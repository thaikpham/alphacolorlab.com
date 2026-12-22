// Nhìn chếch từ trên cao: người chụp đứng yên, xoay từ hông theo xe chạy ngang đường.
import { svg, T, B, K, M, frame, draw, move, rot, box, sheet, scale } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 1140, h = 570, { C } = P, v = { x: 570, y: 372, s: 1.36, pitch: 46, contrast: 0.45 };
  const quat = Array.from({ length: 10 }, (_, i) => { const a = (-58 + i * 11.6) * (Math.PI / 180), b = (-58 + (i + 1) * 11.6) * (Math.PI / 180), r = 250, p = (t) => [Math.sin(t) * r, 1, 128 - Math.cos(t) * r]; return [[0, 1, 128], p(a), p(b)]; });
  const xe = (x) => `<use href="#xe" x="${(x * v.s).toFixed(1)}"/>`;
  const nguoi = [...rot(M.person({ pose: "stand", shirt: C.mustard, style: "short", hair: "#4a3527" }), "y", 158), ...move(scale(rot(M.camera("a7c"), "y", 158), 0.62), 0, 128, -62)];
  return svg("Nhìn chếch từ trên cao xuống con đường. Người chụp đứng yên bên lề, vùng quạt màu cam là cung xoay của máy. Xe tay ga chạy từ trái sang phải, đi qua trước mặt người chụp.",
    frame(30, 30, w, h, `<rect width="${w}" height="${h}" fill="#a9cb87"/>` + draw([box("#8b8f99", [-420, 420], [-2, 0], [-172, -40])], v) + [-340, -200, -60, 80, 220].map((x) => draw([box("#ffffff", [x, x + 70], [0, 0.6], [-110, -104])], v)).join("") + draw(P.tree(120), { ...v, x: 92, y: 116, s: 1.1 }) + draw(P.tree(130), { ...v, x: 1052, y: 116, s: 1.1 }) +
      `<g opacity="0.55">${draw([sheet(K.orange, quat)], v)}</g><g opacity="0.45">${xe(-235)}</g>${xe(0)}<g opacity="0.45">${xe(235)}</g>` + draw(move(nguoi, 0, 0, 142), v)) +
    B("Xoay từ hông, bám theo xe", 600, 682, { f: K.orange }) + T("Xe chạy ngang trước mặt, chân đứng yên", 600, 748), { defs: `<g id="xe">${draw(move(S.rider(C.teal), 0, 0, -96), v)}</g>` });
}
