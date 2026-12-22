// Dựng hình minh họa bài viết từ scripts/illustrations/figures/*.mjs vào public/blog/<tên>.svg.
// npm run illustrations            dựng mọi hình
// npm run illustrations -- tên ... chỉ dựng các hình có tên chứa chuỗi đã cho
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..");
const outDir = join(root, "public", "blog");
const filters = process.argv.slice(2);
const MAX_KB = 160;

mkdirSync(outDir, { recursive: true });
const files = readdirSync(join(here, "figures")).filter((f) => f.endsWith(".mjs")).sort();
let built = 0, failed = 0;
for (const f of files) {
  const name = f.replace(/\.mjs$/, "");
  if (filters.length && !filters.some((x) => name.includes(x))) continue;
  try {
    const mod = await import(pathToFileURL(join(here, "figures", f)).href);
    const svg = mod.default();
    const kb = Buffer.byteLength(svg) / 1024;
    if (kb > MAX_KB) throw new Error(`${kb.toFixed(0)} KB, quá ${MAX_KB} KB`);
    writeFileSync(join(outDir, `${name}.svg`), svg);
    console.log(`ok   ${name}.svg  ${kb.toFixed(0)} KB`);
    built++;
  } catch (e) {
    console.error(`lỗi ${name}: ${e.message}`);
    failed++;
  }
}
const simDir = join(root, "public", "sim");
mkdirSync(simDir, { recursive: true });
for (const [name, make] of Object.entries((await import("./sim.mjs")).default)) {
  if (filters.length && !filters.some((x) => `sim/${name}`.includes(x))) continue;
  writeFileSync(join(simDir, `${name}.svg`), make());
  console.log(`ok   sim/${name}.svg`);
  built++;
}
console.log(`${built} hình${failed ? `, ${failed} lỗi` : ""}`);
if (failed) process.exit(1);
