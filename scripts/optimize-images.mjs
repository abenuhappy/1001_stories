import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const episodesDir = path.join(root, "public", "episodes");

const SOURCE_EXTS = new Set([".png", ".jpg", ".jpeg"]);
const MAX_WIDTH = 1600;
const WEBP_QUALITY = 85;

const entries = await fs.readdir(episodesDir, { withFileTypes: true });
let converted = 0;

for (const entry of entries) {
  if (!entry.isFile()) continue;
  const ext = path.extname(entry.name).toLowerCase();
  if (!SOURCE_EXTS.has(ext)) continue;

  const slug = path.basename(entry.name, ext);
  const srcPath = path.join(episodesDir, entry.name);
  const destPath = path.join(episodesDir, `${slug}.webp`);

  const beforeSize = (await fs.stat(srcPath)).size;

  await sharp(srcPath)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toFile(destPath);

  const afterSize = (await fs.stat(destPath)).size;
  await fs.unlink(srcPath);

  const beforeMB = (beforeSize / 1024 / 1024).toFixed(2);
  const afterKB = (afterSize / 1024).toFixed(0);
  console.log(`Optimized: ${entry.name} (${beforeMB} MB) -> ${slug}.webp (${afterKB} KB)`);
  converted++;
}

console.log(
  converted > 0
    ? `Image optimization finished (${converted} file(s) converted).`
    : "No PNG/JPG files to optimize.",
);
