// Chó chạy trong rừng thông: đúng thì nền thành vệt và chó rõ, sai thì ngược lại.
import { svg, T, B, K, M, frame, draw } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 7, contrast: 0.5 };
  const rung = `<rect x="-90" width="730" height="${h}" fill="#dfeadf"/>${[-40, 40, 120, 210, 300, 390, 470, 560].map((x, i) => draw(M.pine(210 + (i % 3) * 40), { ...q, x, y: 344 + (i % 2) * 10, s: 1 })).join("")}<path d="M-90 340Q260 322 640 338V510H-90Z" fill="#a9cb87"/><path d="M-90 424Q260 404 640 420V510H-90Z" fill="${C.path}"/>${[10, 150, 330, 480].map((x, i) => draw([P.blob([C.rose, K.white, C.mustard, C.rose][i], 9, 0, 12, 0)], { ...q, x, y: 392, s: 1 })).join("")}`;
  const f = (id, sd) => `<filter id="${id}" x="-20%" y="0" width="140%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd} 0"/></filter>`;
  return svg("Hai tấm chú chó chạy trong rừng thông. Tấm đúng: cây thành vệt ngang, chú chó rõ nét. Tấm sai: cây sắc nét, chú chó nhòe theo chiều ngang.",
    frame(xs[0], 40, w, h, `<g filter="url(#nen)"><use href="#rung"/></g><use href="#cho"/>`) + frame(xs[1], 40, w, h, `<use href="#rung"/><g filter="url(#chu)"><use href="#cho"/></g>`) +
    B("Đúng: chủ thể rõ", xs[0] + w / 2, 632, { s: 54, f: K.orange }) + T("Nền thành vệt", xs[0] + w / 2, 700) + B("Sai: chủ thể nhòe", xs[1] + w / 2, 632, { s: 54 }) + T("Nền sắc nét", xs[1] + w / 2, 700),
    { defs: `<g id="rung">${rung}</g><g id="cho">${draw(P.dog({ run: true }), { ...q, x: 280, y: 446, s: 2.5, yaw: 68 })}</g>${f("nen", 34)}${f("chu", 17)}` });
}
