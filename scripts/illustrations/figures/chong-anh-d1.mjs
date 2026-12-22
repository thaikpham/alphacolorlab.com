// Khuôn người tối trên nền trắng cộng họa tiết hoa sáng trên nền tối, ghép bằng Screen thật.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 340, h = 460, xs = [20, 430, 840];
  const khung = (i, c) => `<rect x="${xs[i]}" y="50" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${i === 2 ? 10 : 5}"/>`;
  return svg("Bóng tối của cô gái trên nền trắng, cộng với chùm hoa sáng trên nền tối, bằng ảnh chồng: hoa chỉ hiện bên trong bóng cô gái, nền vẫn trắng.",
    frame(xs[0], 50, w, h, `<use href="#khuon"/>`) + frame(xs[1], 50, w, h, `<use href="#hoa"/>`) + frame(xs[2], 50, w, h, `<g style="isolation:isolate"><use href="#khuon"/><g style="mix-blend-mode:screen"><use href="#hoa"/></g></g>`) + khung(0, "#c9ccd1") + khung(1, "#c9ccd1") + khung(2, K.orange) +
    T("+", 395, 304, { s: 80, w: 700, f: INK }) + T("=", 805, 304, { s: 80, w: 700, f: INK }) + B("Khuôn", xs[0] + w / 2, 602) + T("Người tối", xs[0] + w / 2, 670) + B("Họa tiết", xs[1] + w / 2, 602) + T("Hoa sáng", xs[1] + w / 2, 670) + B("Ảnh chồng", xs[2] + w / 2, 602, { f: K.orange }) + T("Hoa trong bóng", xs[2] + w / 2, 670), { defs: S.doubleDefs() });
}
