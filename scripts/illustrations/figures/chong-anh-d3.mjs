// Ba lớp khi ghép, xếp từ trước ra sau: họa tiết, mặt nạ giữ mắt, khuôn.
import { svg, T, B, K, INK } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 340, h = 460, la = (x, y, body, c) => `<g transform="matrix(0.82 -0.2 0 1 ${x} ${y})"><svg width="${w}" height="${h}">${body}</svg><rect width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="7"/></g>`;
  const matna = `<rect width="${w}" height="${h}" fill="#e9ecef"/><rect x="82" y="158" width="176" height="78" fill="#ffffff" stroke="${K.orange}" stroke-width="8"/><svg x="86" y="162" width="168" height="70" viewBox="86 162 168 70">${S.portrait(170, 560, 2.5)}</svg>`;
  return svg("Ba tấm lớp dựng nghiêng cạnh nhau. Lớp trên là hoa sáng trên nền tối, đặt Screen. Lớp mặt nạ chỉ giữ lại đôi mắt trong khung cam. Lớp dưới là khuôn người tối trên nền trắng.",
    la(66, 130, `<use href="#hoa"/>`, "#c9ccd1") + la(460, 130, matna, K.orange) + la(854, 130, `<use href="#khuon"/>`, "#c9ccd1") +
    B("Lớp trên", 205, 664, { s: 54 }) + T("Hoa, đặt Screen", 205, 730) + B("Mặt nạ", 600, 664, { s: 54, f: K.orange }) + T("Giữ đôi mắt", 600, 730) + B("Lớp dưới", 993, 664, { s: 54 }) + T("Khuôn người tối", 993, 730), { defs: S.doubleDefs() });
}
