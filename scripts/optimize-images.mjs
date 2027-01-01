import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const episodesDir = path.join(root, "public", "episodes");

const SOURCE_EXTS = new Set([".png", ".jpg", ".jpeg"]);
const IGNORED_DIRS = new Set(["thumbs", "og"]);
const MAX_WIDTH = 1080;
const WEBP_QUALITY = 85;

/**
 * Usage:
 *   npm run optimize                         -> public/episodes/ 및 하위 폴더의 PNG/JPG를 WebP로 변환
 *   npm run optimize -- <sourceDir> <slug>   -> <sourceDir>의 이미지들을 public/episodes/<slug>/01.webp~로 일괄 변환
 */
const [, , sourceArg, slugArg] = process.argv;

if (sourceArg && slugArg) {
  const inDir = path.resolve(root, sourceArg);
  const outDir = path.join(episodesDir, slugArg);
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });

  const files = (await fs.readdir(inDir))
    .filter((f) => new Set([".png", ".jpg", ".jpeg", ".webp"]).has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  let totalBytes = 0;
  for (let i = 0; i < files.length; i++) {
    const outName = `${String(i + 1).padStart(2, "0")}.webp`;
    const outPath = path.join(outDir, outName);
    await sharp(path.join(inDir, files[i]))
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toFile(outPath);
    totalBytes += (await fs.stat(outPath)).size;
  }

  console.log(
    `Imported ${files.length} panel(s) -> public/episodes/${slugArg}/ (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`,
  );
  process.exit(0);
}

async function optimizeDir(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      count += await optimizeDir(path.join(dirPath, entry.name));
      continue;
    }
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!SOURCE_EXTS.has(ext)) continue;

    const baseName = path.basename(entry.name, ext);
    const srcPath = path.join(dirPath, entry.name);
    const destPath = path.join(dirPath, `${baseName}.webp`);
    const beforeSize = (await fs.stat(srcPath)).size;

    await sharp(srcPath)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toFile(destPath);

    const afterSize = (await fs.stat(destPath)).size;
    await fs.unlink(srcPath);

    const rel = path.relative(episodesDir, destPath);
    console.log(
      `Optimized: ${entry.name} (${(beforeSize / 1024 / 1024).toFixed(2)} MB) -> ${rel} (${(afterSize / 1024).toFixed(0)} KB)`,
    );
    count++;
  }

  return count;
}

const converted = await optimizeDir(episodesDir);
console.log(
  converted > 0
    ? `Image optimization finished (${converted} file(s) converted).`
    : "No PNG/JPG files to optimize.",
);
