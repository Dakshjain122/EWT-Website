import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const EPIPHANY_IMAGES_DIR = path.join(ROOT, 'ewt_assets', 'epiphany', 'images');
const EPIPHANY_MANIFEST_PATH = path.join(ROOT, 'ewt_assets', 'epiphany', 'IMAGE-MANIFEST.json');
const INSTAGRAM_DIR = path.join(ROOT, 'ewt_assets', 'instagram');
const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const OPTIMIZED_DIR = path.join(PUBLIC_IMAGES_DIR, 'optimized');
const MANIFEST_OUT_PATH = path.join(ROOT, 'public', 'manifest.json');
const HERO_OUT_PATH = path.join(PUBLIC_IMAGES_DIR, 'hero.webp');
const HERO_EDITORIAL_OUT_PATH = path.join(PUBLIC_IMAGES_DIR, 'hero-editorial.webp');
const PORTRAITS_OUT_DIR = path.join(PUBLIC_IMAGES_DIR, 'portraits');
const HERO_MAX_BYTES = 150 * 1024;
const WIDTHS = [480, 960, 1400];

/** 16:10 editorial crop of p30_x2815.webp (1210x908), keeping all 13 volunteers (x=92..1037) and EWT letters while cutting the drop ceiling and cove trim. */
const HERO_CROP = { left: 84, top: 275, width: 960, height: 600 };

/** Pre-cropped 4:5 inner frames removing black outer borders, white Polaroid bottom strips, and inner side pillarbars (p46_x2914.webp). */
const PORTRAIT_SPECS = [
  { file: 'p46_x2911.webp', extract: { left: 94, top: 38, width: 414, height: 518 }, outWidth: 480, outHeight: 600 },
  { file: 'p46_x2913.webp', extract: { left: 94, top: 38, width: 414, height: 518 }, outWidth: 480, outHeight: 600 },
  { file: 'p46_x2914.webp', extract: { left: 94, top: 38, width: 414, height: 518 }, outWidth: 480, outHeight: 600 },
];

/** Permitted photo pages (left empty now that school permissions are confirmed). */
const CONSENT_GATED_PAGES = new Set([]);

/** Specific files excluded from public display (non-photo textures/clipart/unverified scraps). */
const CONSENT_GATED_FILES = new Set([
  'p03_x2714.webp',
  'p04_x2724.webp',
  'p13_x2759.webp',
  'p35_x2854.webp',
  'p38_x2875.webp',
  'p39_x2882.webp',
  'p39_x2884.webp',
  'p39_x2886.webp',
  'p48_x2915.webp',
  'p49_x2916.webp',
]);

/** Unreferenced blank paper textures, clipart, and decorative scraps excluded from public/. */
const EXCLUDED_DECORATIVE_FILES = new Set([
  'p01_x2667.webp',
  'p01_x2675.webp',
  'p03_x2708.webp',
  'p04_x2715.webp',
  'p31_x2821.webp',
  'p31_x2825.webp',
  'p31_x2828.webp',
  'p32_x2839.webp',
  'p32_x2841.webp',
  'p36_x2860.webp',
  'p36_x2861.webp',
  'p36_x2863.webp',
  'p36_x2865.webp',
  'p36_x2866.webp',
  'p37_x2871.webp',
]);

async function loadSharp() {
  try {
    const mod = await import('sharp');
    return mod.default ?? mod;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(
      `[prepare-images] warning: sharp unavailable (${message}). Falling back to copying existing WebPs without resizing.\n`,
    );
    return null;
  }
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function listFiles(dirPath, extensions) {
  if (!fs.existsSync(dirPath)) return [];
  const lowerExts = new Set(extensions.map((ext) => ext.toLowerCase()));
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && lowerExts.has(path.extname(entry.name).toLowerCase()))
    .map((entry) => path.join(dirPath, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

function loadEpiphanyMeta() {
  const byBaseName = new Map();
  if (!fs.existsSync(EPIPHANY_MANIFEST_PATH)) return byBaseName;
  const raw = JSON.parse(fs.readFileSync(EPIPHANY_MANIFEST_PATH, 'utf8'));
  if (!Array.isArray(raw)) return byBaseName;
  for (const item of raw) {
    if (item && typeof item.file === 'string') {
      byBaseName.set(path.basename(item.file), item);
    }
  }
  return byBaseName;
}

function isConsentGated(fileName, meta) {
  if (CONSENT_GATED_FILES.has(fileName.toLowerCase())) {
    return true;
  }
  if (meta && Array.isArray(meta.pages)) {
    return meta.pages.some((p) => CONSENT_GATED_PAGES.has(p));
  }
  return /^p(35|38|39)_/i.test(fileName);
}

async function generateHero(sharp) {
  const candidates = [
    path.join(PUBLIC_IMAGES_DIR, 'p30_x2815.webp'),
    path.join(EPIPHANY_IMAGES_DIR, 'p30_x2815.webp'),
  ];
  const heroSource = candidates.find((p) => fs.existsSync(p));
  if (!heroSource) {
    process.stderr.write('[prepare-images] warning: hero source p30_x2815.webp not found.\n');
    return null;
  }

  if (!sharp) {
    fs.copyFileSync(heroSource, HERO_OUT_PATH);
    fs.copyFileSync(heroSource, HERO_EDITORIAL_OUT_PATH);
    const bytes = fs.statSync(HERO_OUT_PATH).size;
    const relSource = path.relative(ROOT, heroSource).replace(/\\/g, '/');
    return {
      hero: {
        path: '/images/hero.webp',
        source: relSource,
        bytes,
        withinBudget: bytes <= HERO_MAX_BYTES,
        fallbackCopy: true,
      },
      heroEditorial: {
        path: '/images/hero-editorial.webp',
        source: relSource,
        bytes,
        withinBudget: bytes <= HERO_MAX_BYTES,
        fallbackCopy: true,
      },
    };
  }

  const attempts = [
    { width: 1200, height: 750, quality: 82 },
    { width: 1200, height: 750, quality: 78 },
    { width: 1080, height: 675, quality: 74 },
    { width: 960, height: 600, quality: 70 },
  ];

  let chosenBuffer = null;
  let chosenMeta = null;

  for (const attempt of attempts) {
    const buffer = await sharp(heroSource)
      .rotate()
      .extract(HERO_CROP)
      .resize(attempt.width, attempt.height)
      .webp({ quality: attempt.quality, effort: 5 })
      .toBuffer();
    chosenBuffer = buffer;
    chosenMeta = await sharp(buffer).metadata();
    if (buffer.length <= HERO_MAX_BYTES) {
      break;
    }
  }

  if (chosenBuffer) {
    fs.writeFileSync(HERO_EDITORIAL_OUT_PATH, chosenBuffer);
    fs.writeFileSync(HERO_OUT_PATH, chosenBuffer);
  }
  const bytes = fs.statSync(HERO_OUT_PATH).size;
  const relSource = path.relative(ROOT, heroSource).replace(/\\/g, '/');
  const sharedMeta = {
    source: relSource,
    crop: HERO_CROP,
    width: chosenMeta?.width ?? null,
    height: chosenMeta?.height ?? null,
    bytes,
    withinBudget: bytes <= HERO_MAX_BYTES,
    fallbackCopy: false,
  };
  return {
    hero: { path: '/images/hero.webp', ...sharedMeta },
    heroEditorial: { path: '/images/hero-editorial.webp', ...sharedMeta },
  };
}

async function generatePortraits(sharp) {
  ensureDir(PORTRAITS_OUT_DIR);
  const results = [];

  for (const spec of PORTRAIT_SPECS) {
    const candidates = [
      path.join(PUBLIC_IMAGES_DIR, spec.file),
      path.join(EPIPHANY_IMAGES_DIR, spec.file),
    ];
    const srcPath = candidates.find((p) => fs.existsSync(p));
    if (!srcPath) {
      process.stderr.write(`[prepare-images] warning: portrait source ${spec.file} not found.\n`);
      continue;
    }
    const outPath = path.join(PORTRAITS_OUT_DIR, spec.file);
    const relSource = path.relative(ROOT, srcPath).replace(/\\/g, '/');

    if (!sharp) {
      fs.copyFileSync(srcPath, outPath);
      results.push({
        path: `/images/portraits/${spec.file}`,
        source: relSource,
        bytes: fs.statSync(outPath).size,
        fallbackCopy: true,
      });
      continue;
    }

    const outBuf = await sharp(srcPath)
      .rotate()
      .extract(spec.extract)
      .resize(spec.outWidth, spec.outHeight)
      .webp({ quality: 84, effort: 5 })
      .toBuffer();
    fs.writeFileSync(outPath, outBuf);
    const outMeta = await sharp(outBuf).metadata();
    results.push({
      path: `/images/portraits/${spec.file}`,
      source: relSource,
      crop: spec.extract,
      width: outMeta.width ?? spec.outWidth,
      height: outMeta.height ?? spec.outHeight,
      bytes: outBuf.length,
      aspectRatio: '4:5',
      fallbackCopy: false,
    });
  }

  return results;
}

async function processImage(sharp, srcPath, category, epiphanyMeta) {
  const fileName = path.basename(srcPath);
  const stem = path.basename(fileName, path.extname(fileName));
  const outGroupDir = path.join(OPTIMIZED_DIR, category);
  ensureDir(outGroupDir);

  const meta = category === 'epiphany' ? epiphanyMeta.get(fileName) : null;
  const variants = {};
  let sourceWidth = meta?.width ?? null;
  let sourceHeight = meta?.height ?? null;

  if (!sharp) {
    const targetName = `${stem}.webp`;
    const targetPath = path.join(outGroupDir, targetName);
    if (path.extname(fileName).toLowerCase() === '.webp') {
      fs.copyFileSync(srcPath, targetPath);
      variants.original = {
        path: `/images/optimized/${category}/${targetName}`,
        width: sourceWidth,
        height: sourceHeight,
        bytes: fs.statSync(targetPath).size,
      };
    } else {
      const jpgTarget = path.join(outGroupDir, fileName);
      fs.copyFileSync(srcPath, jpgTarget);
      variants.original = {
        path: `/images/optimized/${category}/${fileName}`,
        width: sourceWidth,
        height: sourceHeight,
        bytes: fs.statSync(jpgTarget).size,
      };
    }
    return {
      id: `${category}/${stem}`,
      category,
      sourceFile: path.relative(ROOT, srcPath).replace(/\\/g, '/'),
      section: meta?.section ?? category,
      pages: meta?.pages ?? [],
      consentVerified: category === 'epiphany' ? !isConsentGated(fileName, meta) : false,
      width: sourceWidth,
      height: sourceHeight,
      variants,
    };
  }

  const image = sharp(srcPath).rotate();
  const info = await image.metadata();
  sourceWidth = info.width ?? sourceWidth;
  sourceHeight = info.height ?? sourceHeight;

  for (const targetWidth of WIDTHS) {
    const effectiveWidth =
      typeof sourceWidth === 'number' && sourceWidth > 0
        ? Math.min(targetWidth, sourceWidth)
        : targetWidth;
    const outFile = `${stem}-${targetWidth}.webp`;
    const outPath = path.join(outGroupDir, outFile);

    const outBuf = await sharp(srcPath)
      .rotate()
      .resize({ width: effectiveWidth, withoutEnlargement: true })
      .webp({ quality: targetWidth >= 1400 ? 78 : 76, effort: 4 })
      .toBuffer();
    fs.writeFileSync(outPath, outBuf);

    const outMeta = await sharp(outBuf).metadata();
    variants[String(targetWidth)] = {
      path: `/images/optimized/${category}/${outFile}`,
      width: outMeta.width ?? effectiveWidth,
      height: outMeta.height ?? null,
      bytes: outBuf.length,
    };
  }

  return {
    id: `${category}/${stem}`,
    category,
    sourceFile: path.relative(ROOT, srcPath).replace(/\\/g, '/'),
    section: meta?.section ?? category,
    pages: meta?.pages ?? [],
    consentVerified: category === 'epiphany' ? !isConsentGated(fileName, meta) : false,
    width: sourceWidth,
    height: sourceHeight,
    variants,
  };
}

async function main() {
  ensureDir(PUBLIC_IMAGES_DIR);
  ensureDir(OPTIMIZED_DIR);

  const sharp = await loadSharp();
  if (sharp && typeof sharp.cache === 'function') {
    sharp.cache(false);
  }
  const epiphanyMeta = loadEpiphanyMeta();
  const epiphanyFiles = listFiles(EPIPHANY_IMAGES_DIR, ['.webp']);
  const instagramFiles = listFiles(INSTAGRAM_DIR, ['.jpg', '.jpeg']);

  const heroResult = await generateHero(sharp);
  const hero = heroResult?.hero ?? null;
  const heroEditorial = heroResult?.heroEditorial ?? null;
  const portraits = await generatePortraits(sharp);
  const assets = [];

  for (const srcPath of epiphanyFiles) {
    const fileName = path.basename(srcPath);
    const meta = epiphanyMeta.get(fileName) ?? null;
    if (isConsentGated(fileName, meta) || EXCLUDED_DECORATIVE_FILES.has(fileName.toLowerCase())) {
      continue;
    }
    assets.push(await processImage(sharp, srcPath, 'epiphany', epiphanyMeta));
  }
  for (const srcPath of instagramFiles) {
    assets.push(await processImage(sharp, srcPath, 'instagram', epiphanyMeta));
  }

  const totalVariantBytes = assets.reduce((sum, asset) => {
    const sub = Object.values(asset.variants).reduce((acc, v) => acc + (v.bytes ?? 0), 0);
    return sum + sub;
  }, 0);

  const manifest = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString().slice(0, 10),
    sharpAvailable: Boolean(sharp),
    widths: WIDTHS,
    hero,
    heroEditorial,
    portraits,
    counts: {
      epiphany: epiphanyFiles.length,
      instagram: instagramFiles.length,
      totalSources: assets.length,
      consentGated: assets.filter((a) => !a.consentVerified).length,
      portraits: portraits.length,
      totalVariantKB: Math.round(totalVariantBytes / 1024),
    },
    assets,
  };

  fs.writeFileSync(MANIFEST_OUT_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  process.stdout.write(
    `[prepare-images] done: ${epiphanyFiles.length} epiphany + ${instagramFiles.length} instagram sources -> ${Math.round(totalVariantBytes / 1024)} KB optimized variants\n`,
  );
  if (heroEditorial) {
    process.stdout.write(
      `[prepare-images] heroEditorial: ${heroEditorial.path} (${heroEditorial.bytes} bytes, ${heroEditorial.width}x${heroEditorial.height}, <=150KB: ${heroEditorial.withinBudget})\n`,
    );
  }
  if (hero) {
    process.stdout.write(
      `[prepare-images] hero: ${hero.path} (${hero.bytes} bytes, ${hero.width}x${hero.height}, <=150KB: ${hero.withinBudget})\n`,
    );
  }
  for (const portrait of portraits) {
    process.stdout.write(
      `[prepare-images] portrait: ${portrait.path} (${portrait.bytes} bytes, ${portrait.width}x${portrait.height})\n`,
    );
  }
}

main().catch((err) => {
  process.stderr.write(`[prepare-images] error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
