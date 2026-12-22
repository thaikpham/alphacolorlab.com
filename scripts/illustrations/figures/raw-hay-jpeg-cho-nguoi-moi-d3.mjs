// File Format: RAW một file, RAW & JPEG hai file cùng lúc, JPEG một file.
import { svg, B, M, draw, arrow, picDef, file, onPlane } from "../kit.mjs";

export default function () {
  const tile = (cx, k) => `<g transform="translate(${cx - 84} 70) scale(0.56)">${file(k)}</g>`;
  const card = (x, n) => { const v = { x, y: 510, s: 4.4, yaw: -24, pitch: 14, contrast: 0.6 }; return draw(M.sdCard(), v) + onPlane({ o: [-17, 12, 3.7], w: 34, h: 36 }, 150, 158, B(`${n} file`, 75, 96, { s: 50 }), v); };
  const cols = [[200, ["RAW"], "RAW"], [600, ["RAW", "JPEG"], "RAW & JPEG"], [1000, ["JPEG"], "JPEG"]];
  return svg("Ba lựa chọn File Format: RAW ghi một file, RAW & JPEG ghi hai file cùng lúc, JPEG ghi một file vào thẻ nhớ.",
    cols.map(([x, f, name]) => (f.length > 1 ? tile(x - 92, f[0]) + tile(x + 92, f[1]) : tile(x, f[0])) + arrow([[x, 252], [x, 330]]) + card(x, f.length) + B(name, x, 744)).join(""), { defs: picDef() });
}
