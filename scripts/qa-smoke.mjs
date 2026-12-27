import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';

const results = [];
const detail = [];

function run(name, cmd, args) {
  try {
    execFileSync(cmd, args, {
      cwd: ROOT,
      stdio: 'inherit',
      shell: isWin && cmd === 'npm', // npm is npm.cmd on Windows; node resolves directly
    });
    results.push({ name, pass: true });
  } catch (err) {
    const code = typeof err.status === 'number' ? err.status : 1;
    results.push({ name, pass: false, note: `exit ${code}` });
  }
}

function check(name, fn) {
  try {
    const problems = fn() || [];
    if (problems.length === 0) {
      results.push({ name, pass: true });
    } else {
      results.push({ name, pass: false, note: `${problems.length} issue(s)` });
      for (const p of problems) detail.push(`  ${name}: ${p}`);
    }
  } catch (err) {
    results.push({ name, pass: false, note: err instanceof Error ? err.message : String(err) });
  }
}

// 1-3: build, link check, content audit
run('build', 'npm', ['run', 'build']);
run('link-check', 'node', ['scripts/link-check.mjs']);
run('audit', 'node', ['scripts/audit.mjs']);

// 4: built HTML sanity
check('dist/index.html', () => {
  const problems = [];
  const file = path.join(ROOT, 'dist', 'index.html');
  if (!fs.existsSync(file)) return ['dist/index.html not found'];
  const html = fs.readFileSync(file, 'utf8');
  if (!/<main\b/i.test(html) && !/id=["']root["']/.test(html)) {
    problems.push('no <main> or #root mount');
  }
  if (/(?<!\d)0\+/.test(html)) problems.push('contains "0+" placeholder');
  if (/\bcoming soon\b/i.test(html)) problems.push('contains "coming soon"');
  return problems;
});

// 5: snapshot data contract and image references
check('snapshot.json', () => {
  const problems = [];
  const file = path.join(ROOT, 'public', 'data', 'snapshot.json');
  if (!fs.existsSync(file)) return ['public/data/snapshot.json not found'];
  const raw = fs.readFileSync(file, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    return [`invalid JSON: ${err instanceof Error ? err.message : String(err)}`];
  }

  const core = Array.isArray(data.people?.core) ? data.people.core : [];
  const confirmed = core.filter((p) => p && (p.status === 'confirmed' || p.confirmed === true)).length;
  if (confirmed !== 16) problems.push(`confirmed core roles = ${confirmed}, expected 16`);

  const events = Array.isArray(data.events) ? data.events.length : 0;
  if (events !== 12) problems.push(`dated events = ${events}, expected 12`);

  const tentative = Array.isArray(data.calendarTentative) ? data.calendarTentative.length : 0;
  if (tentative !== 16) problems.push(`tentative rows = ${tentative}, expected 16`);

  if (/(?<!\d)0\+/.test(raw)) problems.push('contains "0+" placeholder');

  const images = [...new Set(raw.match(/\/images\/[A-Za-z0-9._\-/]+/g) || [])];
  for (const url of images) {
    const disk = path.join(ROOT, 'public', url.replace(/^\//, ''));
    if (!fs.existsSync(disk)) problems.push(`missing image ${url}`);
  }
  return problems;
});

// 6: report
const pad = Math.max(...results.map((r) => r.name.length), 4);
console.log('\nQA SMOKE RESULTS');
console.log('-'.repeat(pad + 18));
for (const r of results) {
  const status = r.pass ? 'PASS' : 'FAIL';
  const note = r.note ? `  (${r.note})` : '';
  console.log(`${r.name.padEnd(pad)}  ${status}${note}`);
}
if (detail.length > 0) {
  console.log('\nDetails:');
  console.log(detail.join('\n'));
}
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} gates passed.`);
process.exit(failed > 0 ? 1 : 0);
