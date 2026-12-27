import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const SNAPSHOT_JSON = path.join(ROOT, 'public', 'data', 'snapshot.json');

function walkFiles(dir, predicate) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, predicate));
    } else if (entry.isFile() && predicate(fullPath)) {
      results.push(fullPath);
    }
  }
  return results;
}

/**
 * Replace comment bodies with spaces while preserving line breaks so line numbers stay accurate.
 */
function stripComments(source, isJson) {
  if (isJson) return source;
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:\\])\/\/[^\n]*/g, (m, prefix) => `${prefix}${' '.repeat(m.length - prefix.length)}`);
}

const RULES = [
  {
    id: 'no-zero-plus',
    description: 'No "0+" placeholder counters',
    test: /(?<!\d)0\+/g,
  },
  {
    id: 'no-coming-soon',
    description: 'No "coming soon" outside intentional /wada copy',
    test: /\bcoming soon\b/gi,
    skip: (rel, line) => /wada/i.test(rel) || /wada/i.test(line),
  },
  {
    id: 'no-purple-violet',
    description: 'No purple or violet colors',
    test: /\b(purple|violet)\b/gi,
  },
  {
    id: 'no-gradient',
    description: 'No linear-gradient or radial-gradient',
    test: /\b(linear-gradient|radial-gradient)\b/gi,
  },
  {
    id: 'no-backdrop-filter',
    description: 'No backdrop-filter',
    test: /\bbackdrop-filter\b/gi,
  },
  {
    id: 'no-em-dash',
    description: 'No em dash in user-facing strings',
    test: /\u2014/g,
  },
  {
    id: 'no-console-log',
    description: 'No console.log in shipped code',
    test: /\bconsole\.log\b/g,
    jsonOnlySkip: true,
  },
  {
    id: 'no-as-any',
    description: 'No "as any" type casts',
    test: /\bas\s+any\b/g,
    jsonOnlySkip: true,
  },
  {
    id: 'no-donation-leftovers',
    description: 'No donation-only route strings or terminology in src/**/*.tsx and src/**/*.css',
    test: /\/donate\b|\/track\b|\/ledger\b|EWT-XXXX-XXXX|crypto\.getRandomValues|\bpledge\b|\bdonation code\b/gi,
    jsonOnlySkip: true,
  },
];

function auditFile(filePath, findings) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const isJson = filePath.endsWith('.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  const scrubbed = stripComments(raw, isJson);
  const lines = scrubbed.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const rule of RULES) {
      if (isJson && rule.jsonOnlySkip) continue;
      if (rule.skip && rule.skip(rel, line)) continue;
      rule.test.lastIndex = 0;
      const match = rule.test.exec(line);
      if (match) {
        findings.push({
          file: rel,
          line: i + 1,
          rule: rule.id,
          snippet: line.trim().slice(0, 120),
        });
      }
    }
  }
}

function main() {
  const files = walkFiles(SRC_DIR, (p) => /\.(tsx|css)$/i.test(p));
  if (fs.existsSync(SNAPSHOT_JSON)) {
    files.push(SNAPSHOT_JSON);
  }

  const findings = [];
  for (const filePath of files) {
    auditFile(filePath, findings);
  }

  if (findings.length > 0) {
    process.stderr.write(`[audit] found ${findings.length} violation(s) across ${files.length} file(s):\n`);
    for (const f of findings) {
      process.stderr.write(`  - ${f.file}:${f.line} [${f.rule}] ${f.snippet}\n`);
    }
    process.exit(1);
  }

  process.stdout.write(`[audit] passed: scanned ${files.length} file(s) with 0 violations\n`);
}

main();
