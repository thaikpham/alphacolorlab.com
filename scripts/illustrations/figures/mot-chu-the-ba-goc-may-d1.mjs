// Nhìn từ bên hông: ba máy ở ba độ cao cùng hướng về một người.
import { svg, T, B, K, INK, M, draw, move, rot, scale } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const q = { pitch: 9, contrast: 0.55 };
  // Máy nhìn nghiêng, ống kính hướng sang phải; tilt dương là chúc xuống
  const cam = (x, y, tilt) => draw(rot(rot(move(P.zve10(), 0, -32, 0), "y", -72), "z", -tilt), { ...q, x, y, s: 1.45, contrast: 0.62 });
  const ray = (x, y, tx, ty, c = K.orange) => { const a = Math.atan2(ty - y, tx - x), s = 74, e = 96, x0 = x + Math.cos(a) * s, y0 = y + Math.sin(a) * s, x1 = tx - Math.cos(a) * e, y1 = ty - Math.sin(a) * e, p = (d) => `${x1 + Math.cos(a + d) * 26} ${y1 + Math.sin(a + d) * 26}`; return `<path d="M${x0} ${y0}L${x1} ${y1}M${p(2.45)}L${x1} ${y1}L${p(-2.45)}" fill="none" stroke="${c}" stroke-width="8"/>`; };
  const px = 940, top = 330;
  return svg("Nhìn từ bên hông, ba máy ZV-E10 cùng hướng về một người đứng: máy trên cao chúc xuống, máy ngang mắt nhìn thẳng, máy sát đất ngước lên.",
    draw([...M.slab(150), ...move(P.pot(44), 104, 0, -46)], { ...q, x: px, y: 700, s: 1.2 }) + draw(rot(M.person({ look: 22 }), "y", -66), { ...q, x: px, y: 698, s: 2.1 }) +
    cam(400, 128, 27) + ray(400, 128, px, top) + cam(400, 372, 0) + ray(400, 372, px, 372) + cam(400, 640, -24) + ray(400, 640, px, 430) +
    B("Góc cao", 40, 118, { a: "start", s: 52 }) + T("Nhìn xuống", 40, 176, { a: "start" }) + B("Ngang mắt", 40, 362, { a: "start", s: 52 }) + T("Nhìn thẳng", 40, 420, { a: "start" }) + B("Góc thấp", 40, 630, { a: "start", s: 52 }) + T("Nhìn lên", 40, 688, { a: "start" }));
}
