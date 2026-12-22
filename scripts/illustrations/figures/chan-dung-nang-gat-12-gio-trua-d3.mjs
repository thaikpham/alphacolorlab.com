// Nắng đỉnh đầu tạo bóng dưới mắt, mũi, cằm; Fill-flash chiếu vào đúng những vùng bóng đó.
import { svg, T, B, K, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 4, contrast: 0.45 };
  const nen = `<g id="nen"><rect width="${w}" height="${h}" fill="${C.air}"/>${draw([P.lawn("#a9cb87", 520, -240, 1500), ...move(P.tree(230), -190, 0, -190), ...move(P.tree(200), 200, 0, -210)], { ...q, x: 275, y: 330, s: 1, pitch: 9 })}</g>`;
  const mat = `<g id="mat">${draw(M.person({ style: "short" }), { ...q, x: 275, y: 746, s: 3.1, yaw: 0 })}</g>`;
  // Bóng gắt: hai hốc mắt, dưới mũi, dưới cằm
  const bong = `<g fill="#5a2f22" opacity="0.42"><path d="M216 292L246 306L270 292L266 318L244 332L222 318Z"/><path d="M280 292L304 306L334 292L328 318L306 332L284 318Z"/><path d="M206 362L275 384L344 362L330 412H220Z"/></g>`;
  const burst = (x, y) => `<polygon points="${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, r = i % 2 ? 30 : 74; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ")}" fill="#fff6d6" stroke="${K.orange}" stroke-width="8"/>`;
  return svg("Hai chân dung giữa trưa. Bên trái không flash, có bóng sâu ở hốc mắt, dưới mũi và cằm. Bên phải bật Fill-flash, tia chớp ở góc khung, các vùng bóng trên mặt sáng lên.",
    frame(xs[0], 40, w, h, `<use href="#nen"/><use href="#mat"/>` + bong) + frame(xs[1], 40, w, h, `<use href="#nen"/><use href="#mat"/>` + burst(92, 404)) + `<rect x="${xs[1]}" y="40" width="${w}" height="${h}" fill="none" stroke="${K.orange}" stroke-width="12"/>` +
    B("Không flash", xs[0] + w / 2, 632, { s: 54 }) + T("Bóng sâu ở mắt, cằm", xs[0] + w / 2, 700) + B("Fill-flash", xs[1] + w / 2, 632, { s: 54, f: K.orange }) + T("Vùng bóng sáng lên", xs[1] + w / 2, 700), { defs: nen + mat });
}
