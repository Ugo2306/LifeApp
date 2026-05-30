import sharp from "./_sharp.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const out = resolve(root, "public");
mkdirSync(out, { recursive: true });

const svg = (size) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" ry="${size * 0.22}" fill="url(#g)"/>
  <text x="50%" y="50%" font-family="system-ui, -apple-system, Inter, sans-serif"
        font-size="${size * 0.46}" font-weight="700"
        fill="#ffffff" text-anchor="middle" dominant-baseline="central">L</text>
</svg>
`;

async function build(size, name) {
  const buf = await sharp(Buffer.from(svg(size))).png().toBuffer();
  writeFileSync(resolve(out, name), buf);
  console.log(`  wrote ${name} (${size}x${size})`);
}

await build(192, "icon-192.png");
await build(512, "icon-512.png");
await build(180, "apple-touch-icon.png");
console.log("done.");
