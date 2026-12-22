// Phố đèn lồng: Body EV đổi nền sáng tối, Flash EV chỉ đổi người đứng trước.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 470, xs = [35, 615];
  const nua = (id, a, b) => `<svg width="275" height="${h}"><g filter="url(#${a})"><use href="#${id}"/></g></svg><svg x="275" width="275" height="${h}" viewBox="275 0 275 ${h}"><g filter="url(#${b})"><use href="#${id}"/></g></svg>`;
  const vach = `<path d="M275 0V${h}" stroke="#ffffff" stroke-width="5"/>`;
  const thuoc = (x) => `<path d="M${x + 95} 566H${x + 455}" stroke="${INK}" stroke-width="9"/><rect x="${x + 261}" y="542" width="28" height="48" fill="${K.orange}"/>` + T("−", x + 58, 584, { s: 60, w: 700, f: INK }) + T("+", x + 492, 584, { s: 60, w: 700, f: INK });
  return svg("Hai tấm cô gái đứng trước phố đèn lồng buổi tối, mỗi tấm chia đôi. Bên trái, chỉnh Body EV: nền tối ở nửa trái và sáng ở nửa phải, cô gái giữ nguyên. Bên phải, chỉnh Flash EV: nền giữ nguyên, cô gái tối ở nửa trái và sáng ở nửa phải.",
    frame(xs[0], 40, w, h, nua("nen", "toi", "sang") + vach + `<use href="#nguoi"/>`) + frame(xs[1], 40, w, h, `<use href="#nen"/>` + nua("nguoi", "toi2", "sang2") + vach) + thuoc(xs[0]) + thuoc(xs[1]) +
    B("Body EV: nền", xs[0] + w / 2, 668, { s: 54 }) + B("Flash EV: chủ thể", xs[1] + w / 2, 668, { s: 54, f: K.orange }) + T("Khi cài Ambient only", 600, 748), { defs: `<g id="nen">${S.lanternStreet()}</g><g id="nguoi">${S.portrait(275, 640, 2.7)}</g>${P.tint("toi", 0.45, 0.45, 0.5)}${P.tint("sang", 1.7, 1.65, 1.55)}${P.tint("toi2", 0.42, 0.42, 0.46)}${P.tint("sang2", 1.22, 1.22, 1.2)}` });
}
