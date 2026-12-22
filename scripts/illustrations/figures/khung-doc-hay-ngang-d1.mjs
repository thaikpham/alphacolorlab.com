// Cùng một người ở cùng một nơi: khung ngang giữ cả cánh đồng, khung dọc đưa người lên gần hết chiều cao.
import { svg, T, B, K, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const { C } = P, q = { pitch: 9, contrast: 0.5 }, W = 700, H = 467, w = 380, h = 570;
  const bg = `<rect x="-300" y="-600" width="1300" height="1200" fill="${C.air}"/>` + draw([...move(M.peak(280, 170, "#a9b7b5", 4, false), -190, 0, 0), ...move(M.peak(330, 220, "#9fb0ae", 9, false), 170, 0, -60)], { x: 350, y: 214, s: 0.8, pitch: 4, contrast: 0.3 }) + draw(P.terraces(6, 1100), { x: 350, y: 470, s: 0.92, pitch: 24, contrast: 0.45 }) + draw(P.house(120, 92, C.cream, C.brick), { ...q, x: 560, y: 262, s: 0.8, yaw: -14 }) + draw(P.palm(230), { ...q, x: 96, y: 330, s: 0.95 }) + draw(P.palm(190), { ...q, x: 646, y: 300, s: 0.8 });
  const girl = draw([...M.person({ pose: "wave" }), ...P.nonla()], { ...q, x: 0, y: 0, s: 1, yaw: -10 });
  return svg("Cùng một cô gái đội nón lá trên ruộng bậc thang. Khung ngang thấy núi, nhà và hàng dừa quanh cô. Khung dọc cô cao gần hết khung, bối cảnh thu lại.",
    frame(30, 40 + h - H, W, H, `<use href="#bg"/>` + draw(P.cloud(0.95), { ...q, x: 300, y: 66 }) + `<use href="#girl" transform="translate(356 398) scale(0.86)"/>`) + frame(790, 40, w, h, `<g transform="translate(-512 -186) scale(2)"><use href="#bg"/></g><use href="#girl" transform="translate(186 546) scale(2.12)"/>`) +
    B("Khung ngang", 30 + W / 2, 692, { s: 54 }) + T("Giữ bối cảnh quanh người", 30 + W / 2, 754) + B("Khung dọc", 790 + w / 2, 692, { s: 54 }) + T("Người lớn hơn", 790 + w / 2, 754), { defs: `<g id="bg">${bg}</g><g id="girl">${girl}</g>` });
}
