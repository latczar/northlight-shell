// Writes the site's media and assets/media.json:
// - the two brand marks, drawn here as SVG;
// - the stock photos listed in assets/photos.json, fetched from Unsplash as 1600px and 800px WebP crops (16:10).
// Kestrel Garage is fictional, so the photos are stock images that stand in for it. They are free to use under the
// Unsplash Licence and were chosen with no watermarks, logos, signs or number plates.
// Usage: node scripts/make-media.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const brand = {
  "kestrel-badge.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
    '<circle cx="80" cy="80" r="76" fill="#1F2328" stroke="#14B8A6" stroke-width="6"/>' +
    '<path d="M40 92c18-4 30-14 40-34 6 16 18 26 40 30-20 2-32 8-40 24-8-14-20-20-40-20z" fill="#2DD4BF"/>' +
    '<text x="80" y="134" fill="#E8ECEF" font-family="Manrope, Inter, Arial, sans-serif" font-size="15" font-weight="800" text-anchor="middle" letter-spacing="3">KESTREL</text></svg>\n',
  "northlight-mark.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 2 19 13 30 16 19 19 16 30 13 19 2 16 13 13Z" fill="#14B8A6"/></svg>\n',
};
const sizes = [["", 1600, 1000], ["-800", 800, 500]];
const LICENCE = "Unsplash Licence";

mkdirSync(join(root, "assets/img"), { recursive: true });
mkdirSync(join(root, "assets/brand"), { recursive: true });
const record = (folder, file, data, extra = {}) => {
  writeFileSync(join(root, "assets", folder, file), data);
  return { file: `${folder}/${file}`, bytes: Buffer.byteLength(data), sha256: createHash("sha256").update(data).digest("hex"), ...extra };
};

const { photos } = JSON.parse(readFileSync(join(root, "assets/photos.json"), "utf8"));
const images = [];
for (const photo of photos) {
  if (!/^[a-z0-9-]+$/.test(photo.name) || !/^photo-[0-9]+-[0-9a-f]+$/.test(photo.id) || !photo.page.startsWith("https://unsplash.com/photos/")) {
    throw new Error(`assets/photos.json: bad entry ${JSON.stringify(photo)}`);
  }
  for (const [suffix, w, h] of sizes) {
    const url = `https://images.unsplash.com/${photo.id}?w=${w}&h=${h}&fit=crop&fm=webp&q=62${photo.crop ?? ""}`;
    const response = await fetch(url);
    if (!response.ok || response.headers.get("content-type") !== "image/webp") throw new Error(`${url}: HTTP ${response.status} ${response.headers.get("content-type")}`);
    const data = Buffer.from(await response.arrayBuffer());
    images.push(record("img", `${photo.name}${suffix}.webp`, data, { source: photo.page, licence: LICENCE }));
  }
}
const manifest = {
  note: "Stock photos (Unsplash Licence) standing in for a fictional business, and the drawn brand marks. Regenerate with node scripts/make-media.mjs.",
  images,
  brand: Object.entries(brand).map(([file, svg]) => record("brand", file, svg)),
};
writeFileSync(join(root, "assets/media.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`wrote ${images.length} photos and ${manifest.brand.length} brand files`);
