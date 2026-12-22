// Cùng bàn cà phê, ba lựa chọn của Priority Set in AWB; Ambience hợp bàn có đèn vàng.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  const col = (i, f, a, b, c = INK) => frame(xs[i], 40, w, h, `<g filter="url(#${f})"><use href="#ban"/></g>`) + (i === 1 ? `<rect x="${xs[i]}" y="40" width="${w}" height="${h}" fill="none" stroke="${K.orange}" stroke-width="12"/>` : "") + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694, { s: 44 });
  return svg("Ba tấm chụp cùng một bàn cà phê có đèn vàng, tách trắng, bánh sừng bò và con mèo trắng. Standard hơi ấm, Ambience ấm vàng và có viền cam, White cho đĩa và mèo trắng hẳn.",
    col(0, "std", "Standard", "Máy tự chỉnh") + col(1, "amb", "Ambience", "Giữ không khí ấm", K.orange) + col(2, "whi", "White", "Ưu tiên màu trắng"), { defs: `<g id="ban">${S.cafeTable()}</g>` + P.tint("std", 1.02, 0.94, 0.8) + P.tint("amb", 1.05, 0.84, 0.54) + P.tint("whi", 1.02, 1.03, 1.05) });
}
