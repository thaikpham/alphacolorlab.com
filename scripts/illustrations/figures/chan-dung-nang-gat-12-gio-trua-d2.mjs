// Ngược sáng: đo vào nền trời thì mặt tối, đặt vòng Spot lên mặt thì mặt sáng đúng và nền sáng hơn.
import { svg, T, B, K, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 9, contrast: 0.5 };
  const nen = `<g id="nen"><rect width="${w}" height="${h}" fill="#b9d6e4"/><circle cx="452" cy="92" r="58" fill="#fff6d6"/>${draw([P.lawn("#a9cb87", 520, -240, 760), ...move(P.house(150, 120, C.cream, C.brick), -176, 0, -220), ...move(P.tree(190), 190, 0, -190)], { ...q, x: 275, y: 356, s: 1 })}</g>`;
  const nguoi = `<g id="ng">${draw(M.person({ style: "pony" }), { ...q, x: 275, y: 560, s: 2.1, yaw: -8, pitch: 6 })}</g>`;
  const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="62" fill="none" stroke="#ffffff" stroke-width="20"/><circle cx="${x}" cy="${y}" r="62" fill="none" stroke="${K.orange}" stroke-width="12"/>`;
  return svg("Hai tấm chân dung ngược sáng. Bên trái vòng đo nằm trên nền trời cạnh mặt trời, mặt cô gái tối. Bên phải vòng Spot đặt đúng lên mặt, mặt sáng rõ và nền trời sáng hơn.",
    frame(xs[0], 40, w, h, `<use href="#nen"/><g filter="url(#toi)"><use href="#ng"/></g>` + ring(440, 104)) + frame(xs[1], 40, w, h, `<g filter="url(#sang)"><use href="#nen"/></g><use href="#ng"/>` + ring(268, 256)) +
    B("Đo vào nền sáng", xs[0] + w / 2, 632, { s: 54 }) + T("Mặt bị tối", xs[0] + w / 2, 700) + B("Đo Spot vào mặt", xs[1] + w / 2, 632, { s: 54, f: K.orange }) + T("Mặt sáng đúng", xs[1] + w / 2, 700), { defs: nen + nguoi + P.tint("toi", 0.44, 0.44, 0.52) + P.tint("sang", 1.2, 1.16, 1.12) });
}
