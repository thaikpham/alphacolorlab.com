// Đa điểm đo cả khung bằng nhiều ô, Điểm chỉ đo một vòng nhỏ ở giữa. Phần cam là nơi máy đo.
import { svg, T, B, K, landDef, whoDef, frame } from "../kit.mjs";

export default function () {
  const w = 540, h = 500, xs = [40, 620];
  const scene = `<use href="#land"/><use href="#who" x="14" y="4"/>`;
  const cols = 5, rows = 4, g = 10, cw = (w - 40 - g * (cols - 1)) / cols, ch = (h - 40 - g * (rows - 1)) / rows;
  const cells = Array.from({ length: cols * rows }, (_, i) => `<rect x="${(20 + (i % cols) * (cw + g)).toFixed(1)}" y="${(20 + Math.floor(i / cols) * (ch + g)).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${K.orange}" fill-opacity="0.2" stroke="${K.orange}" stroke-width="5"/>`).join("");
  const spot = `<circle cx="${w / 2}" cy="${h / 2}" r="66" fill="${K.orange}" fill-opacity="0.25" stroke="${K.orange}" stroke-width="9"/>`;
  return svg("Cùng một cảnh: Đa điểm đo ở nhiều ô trải khắp khung, Điểm chỉ đo trong một vòng nhỏ ở giữa khung.",
    frame(xs[0], 50, w, h, scene + cells) + frame(xs[1], 50, w, h, scene + spot) +
    B("Đa điểm", xs[0] + w / 2, 652) + T("Đo cả khung", xs[0] + w / 2, 720) + B("Điểm", xs[1] + w / 2, 652) + T("Chỉ đo vùng giữa", xs[1] + w / 2, 720), { defs: landDef() + whoDef() });
}
