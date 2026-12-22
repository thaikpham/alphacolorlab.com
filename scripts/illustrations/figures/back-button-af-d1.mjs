// Máy A7C II nhìn từ sau: mặc định ngón trỏ làm cả hai việc, sau khi tách thì ngón cái giữ AF On.
import { svg, T, B, K, frame, draw, move, rot, cameraBack } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, v = { x: 236, y: 432, s: 3.4, yaw: 0, pitch: 7, contrast: 0.6 };
  const nen = `<rect width="${w}" height="${h}" fill="#dfe6df"/><rect y="394" width="${w}" height="120" fill="#b98d69"/><rect y="394" width="${w}" height="10" fill="#d2a987"/>`;
  const may = (sw) => cameraBack("a7c", v, `<svg width="300" height="200"><use href="#meo"/>${P.af(118, 52, 74, 62, sw)}</svg>`);
  const tro = draw(P.finger(58), { ...v, x: 236 + 47 * 3.4, y: 432 - 69 * 3.4 });
  const cai = draw(move(rot(rot(P.finger(48), "x", 22), "z", -112), 29.4, 44, 16), v);
  return svg("Hai máy A7C II nhìn từ phía sau, màn hình có con mèo trong khung nét. Bên trái chỉ có ngón trỏ trên nút chụp. Bên phải ngón cái giữ phím AF On ở lưng máy, ngón trỏ chỉ để chụp.",
    frame(xs[0], 40, w, h, nen + may("#ffffff") + tro) + frame(xs[1], 40, w, h, nen + may(K.orange) + tro + cai) +
    B("Mặc định", xs[0] + w / 2, 632) + T("Nút chụp: lấy nét và chụp", xs[0] + w / 2, 700, { s: 44 }) + B("Sau khi tách", xs[1] + w / 2, 632, { f: K.orange }) + T("AF On: nét. Nút chụp: chụp", xs[1] + w / 2, 700, { s: 42 }), { defs: `<g id="meo">${S.catSill()}</g>` });
}
