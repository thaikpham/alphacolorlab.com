// Qua tán phượng: khung lấy nét đặt lên hoa thì người mờ, đặt lên mặt người thì hoa tự mờ.
import { svg, T, B, K, M, draw, move, box, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 9, contrast: 0.5 };
  const yard = `<rect x="-60" y="-60" width="670" height="620" fill="${C.air}"/>` + draw([P.lawn("#a9cb87", 520, -240, 700), box(C.path, [-60, 70], [-3, 1], [-150, 700]), ...move(P.house(250, 150, "#e6c77f", C.brick), 0, 0, -210)], { ...q, x: 275, y: 352, s: 1 }) + draw(M.person({ pose: "wave" }), { ...q, x: 282, y: 520, s: 1.85, yaw: -10 });
  // Tán lá và hoa phượng ôm bốn góc
  const red = "#c8402f", spot = [[20, 40, 92, 0], [120, -14, 74, 1], [-10, 160, 70, 1], [230, -34, 60, 0], [430, -20, 82, 1], [530, 50, 96, 0], [560, 190, 72, 1], [330, -44, 56, 1], [-6, 300, 62, 0], [20, 430, 84, 1], [120, 520, 76, 0], [556, 330, 58, 0], [540, 450, 88, 1], [430, 530, 66, 0]];
  const leaf = draw(spot.map(([x, y, r, k], i) => P.blob(k ? red : i % 3 ? K.moss : C.leaf, r, x - 275, 250 - y, (i % 4) * 30)), { x: 275, y: 250, s: 1, contrast: 0.5 });
  return svg("Nhìn qua tán phượng đỏ về phía cô gái trước ngôi nhà vàng. Bên trái khung lấy nét nằm trên hoa: hoa nét, cô gái mờ. Bên phải khung lấy nét nằm trên mặt cô gái: cô gái nét, hoa mờ.",
    frame(xs[0], 40, w, h, `<g filter="url(#s)"><use href="#yard"/></g><use href="#leaf"/>` + P.af(26, 372, 128, 116, "#ffffff", 9)) + frame(xs[1], 40, w, h, `<use href="#yard"/><g filter="url(#b)"><use href="#leaf"/></g>` + P.af(194, 174, 172, 164)) +
    B("Nét vào khung", xs[0] + w / 2, 632, { s: 54 }) + T("Người bị mờ", xs[0] + w / 2, 700) + B("Nét vào người", xs[1] + w / 2, 632, { s: 54, f: K.orange }) + T("Khung tự mờ đi", xs[1] + w / 2, 700), { defs: `<g id="yard">${yard}</g><g id="leaf">${leaf}</g>` + blurDef("s", 8) + blurDef("b", 14) });
}
