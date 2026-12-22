// Ba bước gửi ảnh: chọn ảnh trên máy, ghép nối bằng QR hoặc SSID, ảnh về điện thoại.
import { svg, T, B, K, M, draw, rng, arrow, picDef, pic, onPlane, cameraBack } from "../kit.mjs";

export default function () {
  const v = (x, yaw) => ({ x, y: 262, s: 2.5, yaw, pitch: 8, contrast: 0.55 });
  const shot = `<g transform="scale(${300 / 540})"><use href="#pic"/></g>`;
  // Mã QR minh họa 13×13, không quét được
  const r = rng(11), eye = (x, y) => (x < 5 && y < 5) || (x > 7 && y < 5) || (x < 5 && y > 7), dots = [];
  for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) if (!eye(x, y) && r() < 0.5) dots.push(`M${x} ${y}h1v1h-1z`);
  const corner = (x, y) => `<path d="M${x} ${y}h4v4h-4zM${x + 0.8} ${y + 0.8}v2.4h2.4v-2.4z" fill-rule="evenodd"/><rect x="${x + 1.4}" y="${y + 1.4}" width="1.2" height="1.2"/>`;
  const qr = `<rect width="136" height="288" fill="#ffffff"/><g transform="translate(16 74) scale(8)" fill="#1d1e22"><path d="${dots.join("")}"/>${corner(0, 0)}${corner(9, 0)}${corner(0, 9)}</g>`;
  const got = `<rect width="136" height="288" fill="#ffffff"/><svg width="136" height="288" viewBox="120 40 170 360" preserveAspectRatio="xMidYMid slice"><use href="#land"/><use href="#who"/></svg>`;
  const phone = (x, m) => draw(M.phone(), v(x, 16)) + onPlane(M.PHONE, 136, 288, m, v(x, 16));
  const step = (x, a, b) => B(a, x, 560, { s: 54 }) + T(b, x, 620);
  return svg("Ba bước gửi ảnh từ máy Sony: chọn ảnh trên máy, ghép nối bằng QR hoặc SSID, ảnh về điện thoại. A7C II cần ghép nối trước bằng Smartphone Connection.", `
${cameraBack("a7c", { x: 208, y: 384, s: 2.85, yaw: 14, pitch: 13, contrast: 0.62 }, shot)}
${phone(660, qr)}${phone(1020, got)}
${arrow([[440, 280], [512, 280]], K.orange)}${arrow([[804, 280], [876, 280]], K.orange)}
${step(210, "Chọn ảnh", "trên máy")}${step(660, "Ghép nối", "QR hoặc SSID")}${step(1020, "Ảnh về", "điện thoại")}
${T("A7C II cần ghép nối trước bằng Smartphone Connection", 600, 740, { s: 42, w: 600, f: "#24262b" })}`, { defs: picDef() });
}
