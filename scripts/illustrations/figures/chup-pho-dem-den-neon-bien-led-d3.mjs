// Đăng ký Custom WB ngoài phố dưới đèn đường: chọn Custom, tờ trắng phủ kín khung, bấm giữa hai lần.
import { svg, T, B, K, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P;
  const night = () => `<g filter="url(#dem)"><rect width="${w}" height="${h}" fill="#7f8fc0"/>${draw([...move(P.house(150, 230, "#c9b48a", C.brick), -110, 0, -200), ...move(P.house(150, 280, C.cream, "#5f5a66"), 60, 0, -210)], { x: 185, y: 400, s: 1, pitch: 8, contrast: 0.5 })}<rect y="400" width="${w}" height="110" fill="#a9a4b4"/></g>`;
  const paper = `<g filter="url(#natri)"><rect width="${w}" height="${h}" fill="#d9cdb4"/>${draw([...move(P.house(170, 250, "#c9b48a", C.brick), -96, 0, -200), ...move(P.house(150, 220, C.cream, "#5f5a66"), 84, 0, -210)], { x: 185, y: 430, s: 1, pitch: 8, contrast: 0.4 })}${S.paperGirl(185, 300, 1.12, { style: "pony" })}</g>` + `<rect x="98" y="248" width="174" height="116" fill="none" stroke="${K.orange}" stroke-width="10"/>`;
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 52 }) + T(b, xs[i] + w / 2, 694, { s: 44 });
  return svg("Ba bước đăng ký Custom WB ngoài phố đêm: chọn biểu tượng Custom trên màn hình ZV-E10, cô gái giơ tờ giấy trắng dưới đèn đường vàng cho phủ kín khung, ngón tay bấm nút giữa hai lần.",
    col(0, night() + S.zvBack(185, 372, 2.95, S.wbMenu()), "1. Custom", "Chọn ô 1 đến 3") + col(1, paper, "2. Tờ trắng", "Phủ kín khung") + col(2, night() + S.pressWheel(150, 236, 6.4), "3. Bấm giữa", "Bấm lại để lưu"), { defs: P.tint("dem", 0.42, 0.48, 0.64) + P.tint("natri", 1.02, 0.74, 0.36) });
}
