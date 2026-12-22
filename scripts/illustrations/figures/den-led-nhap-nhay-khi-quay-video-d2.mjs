// Hai màn hình A7C II: Anti-flicker Shoot. chỉ cho ảnh tĩnh, Var. Shutter dùng cả khi quay.
import { svg, T, B, K, frame, draw, cameraBack } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P;
  const nen = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="372" width="${w}" height="140" fill="#b98d69"/><rect y="372" width="${w}" height="10" fill="#d2a987"/>`;
  const may = (scr) => cameraBack("a7c", { x: 270, y: 412, s: 3.3, yaw: 0, pitch: 7, contrast: 0.6 }, `<svg width="300" height="200" viewBox="0 0 300 200"><use href="#sk"/>${scr}</svg>`);
  const anh = `<rect x="14" y="14" width="62" height="46" fill="#ffffff"/><rect x="20" y="20" width="50" height="34" fill="#7fae62"/><path d="M20 54L38 32L50 44L58 36L70 54Z" fill="#3f6b45"/>`;
  const phim = `<rect x="14" y="14" width="104" height="42" fill="#24262b"/><circle cx="36" cy="35" r="11" fill="#e2483d"/><path d="M58 24V46M72 24V46M86 24V46M100 24V46" stroke="#ffffff" stroke-width="6"/>`;
  return svg("Hai máy A7C II cùng quay về ca sĩ trên sân khấu dưới đèn LED. Bên trái màn hình có biểu tượng ảnh: Anti-flicker Shoot. chỉ dùng cho ảnh tĩnh. Bên phải có thêm biểu tượng quay phim: Var. Shutter dùng cho ảnh tĩnh và video.",
    frame(xs[0], 40, w, h, nen + may(anh)) + frame(xs[1], 40, w, h, nen + may(anh + `<g transform="translate(74 2)">${phim}</g>`)) +
    B("Anti-flicker Shoot.", xs[0] + w / 2, 632, { s: 54 }) + T("Chỉ dùng cho ảnh tĩnh", xs[0] + w / 2, 700) + B("Var. Shutter", xs[1] + w / 2, 632, { s: 54, f: K.orange }) + T("Ảnh tĩnh và video", xs[1] + w / 2, 700), { defs: `<g id="sk">${S.stage()}</g>` });
}
