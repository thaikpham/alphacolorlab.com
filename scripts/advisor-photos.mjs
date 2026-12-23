// Ảnh minh họa cho từng đáp án của Tư vấn combo (/wiki/tu-van).
// Đọc data/advisor-photos.json (khóa là "<mã câu>-<mã đáp án>"), tải ảnh gốc từ Wikimedia Commons, cắt 3:2 rồi ghi public/advisor/<khóa>.webp.
// Khóa "vs-<vấn đề>-a" và "-b" là cặp ảnh trước và sau ở trang kết quả: cùng một ảnh, khác hiệu ứng hoặc khung cắt.
// Chạy: npm run advisor:photos [khóa...]   Ảnh gốc giữ ở .advisor-photos/ (không vào git) để lần sau khỏi tải lại.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const W = 640, H = 427;
const root = path.join(import.meta.dirname, "..");
const cache = path.join(root, ".advisor-photos"), out = path.join(root, "public/advisor");
const photos = JSON.parse(fs.readFileSync(path.join(root, "data/advisor-photos.json"), "utf8"));
const only = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ảnh gốc từ Commons, mặc định rộng 1280px (ảnh cắt sát thì lấy rộng hơn); bị báo bận thì chờ rồi thử lại. */
async function original(file, width = 1280) {
  const to = path.join(cache, (width === 1280 ? "" : `${width}-`) + file.replace(/[^\w.-]+/g, "_"));
  if (fs.existsSync(to)) return to;
  fs.mkdirSync(cache, { recursive: true });
  for (let t = 0; t < 6; t++) {
    const res = await fetch(`https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/${encodeURIComponent(file)}&width=${width}`, { headers: { "User-Agent": "photo-fetch/1.0" } });
    if (res.ok && res.headers.get("content-type")?.startsWith("image/")) {
      fs.writeFileSync(to, Buffer.from(await res.arrayBuffer()));
      await sleep(1500);
      return to;
    }
    await sleep(1000 * Math.max(15, Number(res.headers.get("retry-after") ?? 0)));
  }
  throw new Error(`Không tải được ${file}`);
}

/** Cắt 3:2. crop: [trái, trên, rộng] theo tỷ lệ bề ngang và bề cao ảnh gốc; không có thì cắt giữa. */
async function cut(src, crop) {
  const { data, info } = await sharp(src).rotate().toColourspace("srgb").removeAlpha().png().toBuffer({ resolveWithObject: true });
  if (!crop) return sharp(data).resize(W, H).png().toBuffer();
  const width = Math.round(crop[2] * info.width), height = Math.round((width * H) / W);
  const left = Math.min(Math.round(crop[0] * info.width), info.width - width), top = Math.min(Math.round(crop[1] * info.height), info.height - height);
  if (height > info.height || top < 0 || left < 0) throw new Error(`Khung cắt vượt ảnh: ${src}`);
  return sharp(data).extract({ left, top, width, height }).resize(W, H).png().toBuffer();
}

const layer = (img, opacity) => sharp(img).ensureAlpha(opacity).png().toBuffer();
/** Chồng nhiều bản lệch nhau, mỗi bản góp phần bằng nhau. */
async function stack(img, shifts, zoom = 1.12) {
  const w = Math.round(W * zoom), h = Math.round(H * zoom), big = await sharp(img).resize(w, h).png().toBuffer();
  const at = ([x, y]) => sharp(big).extract({ left: Math.round((w - W) / 2 + x), top: Math.round((h - H) / 2 + y), width: W, height: H }).png().toBuffer();
  const [first, ...rest] = await Promise.all(shifts.map(at));
  return sharp(first).composite(await Promise.all(rest.map(async (b, i) => ({ input: await layer(b, 1 / (i + 2)) })))).png().toBuffer();
}

const GRADES = {
  natural: (s) => s,
  warm: (s) => s.linear([1.06, 1, 0.86], [8, 2, -2]).modulate({ saturation: 1.12 }),
  airy: (s) => s.modulate({ saturation: 0.72 }).linear([0.78, 0.79, 0.8], [62, 63, 66]),
  film: (s) => s.modulate({ saturation: 0.95 }).linear([1.12, 1.08, 0.98], [-72, -62, -40]),
};
const grade = (img, name) => GRADES[name](sharp(img)).png().toBuffer();
const slice = (img, left, width) => sharp(img).extract({ left, top: 0, width, height: H }).png().toBuffer();
const line = (x) => ({ input: { create: { width: 4, height: H, channels: 3, background: "#ffffff" } }, left: x - 2, top: 0 });

const EFFECTS = {
  /** Nhòe ngang vì tốc độ chậm. */
  smear: (img) => stack(img, Array.from({ length: 17 }, (_, i) => [(i - 8) * 2.2, (i - 8) * 0.4])),
  /** Khung hình rung: ba khung liền nhau lệch hướng. */
  shake: (img) => stack(img, [[-15, -9], [11, 13], [17, -11]]),
  /** Nhiễu hạt màu của ISO cao, số ngẫu nhiên cố định để dựng lại ra đúng file cũ. */
  noise: async (img) => {
    const { data, info } = await sharp(img).linear(1.5, 10).raw().toBuffer({ resolveWithObject: true });
    let s = 12345;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
    for (let y = 0; y < info.height; y += 2) for (let x = 0; x < info.width; x += 2) {
      const all = r() * 46, n = [all + r() * 50, all + r() * 36, all + r() * 58];
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        if (x + dx >= info.width || y + dy >= info.height) continue;
        const i = ((y + dy) * info.width + x + dx) * info.channels;
        for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, data[i + c] + n[c]));
      }
    }
    return sharp(data, { raw: info }).png().toBuffer();
  },
  /** Cả ảnh ngả xanh xám. */
  flat: (img) => sharp(img).modulate({ saturation: 0.35 }).linear([0.78, 0.86, 0.7], [26, 30, 22]).png().toBuffer(),
  /** Giữ người nét, làm mờ phần còn lại. outline: đường viền người theo điểm ảnh của khung 640×427. Người được để trong suốt trước khi làm mờ nên màu áo không lem ra nền. */
  defocus: async (img, { outline }) => {
    const shape = (blur) => sharp(Buffer.from(`<svg width="${W}" height="${H}"><path d="M${outline}Z" fill="#fff"/></svg>`)).png().toBuffer().then((b) => (blur ? sharp(b).blur(blur).png().toBuffer() : b));
    const back = await sharp(await sharp(img).ensureAlpha().composite([{ input: await shape(), blend: "dest-out" }]).png().toBuffer()).blur(13).raw().toBuffer({ resolveWithObject: true });
    for (let i = 3; i < back.data.length; i += 4) back.data[i] = 255;
    const person = await sharp(img).ensureAlpha().composite([{ input: await shape(0.9), blend: "dest-in" }]).png().toBuffer();
    return sharp(back.data, { raw: back.info }).composite([{ input: person }]).removeAlpha().png().toBuffer();
  },
  /** Nửa trái ngả xanh xám, nửa phải là màu gốc. */
  dull: async (img) => {
    const bad = await EFFECTS.flat(img);
    return sharp(img).composite([{ input: await slice(bad, 0, W / 2), left: 0, top: 0 }, line(W / 2)]).png().toBuffer();
  },
  /** Bốn dải màu cạnh nhau. */
  strips: async (img) => {
    const w = W / 4;
    return sharp(img).composite([...(await Promise.all(Object.keys(GRADES).map(async (g, i) => ({ input: await slice(await grade(img, g), i * w, w), left: i * w, top: 0 })))), line(w), line(2 * w), line(3 * w)]).png().toBuffer();
  },
  ...Object.fromEntries(Object.keys(GRADES).map((g) => [g, (img) => grade(img, g)])),
};

fs.mkdirSync(out, { recursive: true });
for (const [id, p] of Object.entries(photos)) {
  if (only.length && !only.includes(id)) continue;
  let img = await cut(await original(p.file, p.width), p.crop);
  if (p.effect) img = await EFFECTS[p.effect](img, p);
  const { size } = await sharp(img).webp({ quality: 74, effort: 6 }).toFile(path.join(out, `${id}.webp`));
  console.log(id, `${Math.round(size / 1024)} KB`);
}
