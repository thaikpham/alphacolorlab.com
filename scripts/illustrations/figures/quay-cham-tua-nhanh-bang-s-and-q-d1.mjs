// Chậm: chó nhảy qua rào với nhiều hình sát nhau. Nhanh: xe tay ga vọt qua phố. Bình thường: cô gái đi bộ.
import { svg, T, B, K, INK, M, frame, draw, box } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, q = { pitch: 7, contrast: 0.5 };
  const co = `<rect width="${w}" height="${h}" fill="${C.air}"/><path d="M0 330Q180 296 370 322V500H0Z" fill="#a9cb87"/><path d="M0 420Q200 396 370 416V500H0Z" fill="#8fbf6b"/>`;
  const nhay = [[52, 392], [112, 312], [185, 270], [258, 312], [318, 392]];
  const cham = co + draw(P.tree(150), { ...q, x: 60, y: 334, s: 1 }) + draw([box(K.white, [-6, 6], [0, 92], [-60, -52]), box(K.white, [-6, 6], [0, 92], [52, 60]), box(K.orange, [-5, 5], [74, 90], [-60, 60])], { ...q, x: 185, y: 424, s: 1, yaw: 24 }) + nhay.map(([x, y], i) => `<g opacity="${i === 2 ? 1 : 0.42}"><use href="#cho" x="${x}" y="${y + 24}"/></g>`).join("");
  const pho = `<rect width="${w}" height="${h}" fill="${C.air}"/>${draw(P.house(150, 210, C.cream, C.brick), { ...q, x: 92, y: 356, s: 1 })}${draw(P.house(150, 170, C.rose, C.teal), { ...q, x: 288, y: 356, s: 1 })}<rect y="352" width="${w}" height="150" fill="#8b8f99"/><path d="M0 452H60M110 452H200M250 452H340" stroke="#ffffff" stroke-width="9"/>`;
  const nhanh = pho + `<path d="M0 330H120M0 366H92M0 402H130" stroke="#ffffff" stroke-width="10"/>` + draw(S.rider(C.mustard), { ...q, x: 216, y: 436, s: 1.12, yaw: -14 });
  const thuong = co + draw(P.lamppost(240), { ...q, x: 70, y: 392, s: 1 }) + draw(P.bench(110), { ...q, x: 288, y: 372, s: 1 }) + draw(M.person({ pose: "run" }), { ...q, x: 196, y: 440, s: 1.36, yaw: 24 });
  const col = (i, body, a, b, c = INK) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694, { s: 42 });
  return svg("Ba ví dụ tốc độ phát. Chó nhảy qua rào với năm vị trí sát nhau: chậm 4 lần. Xe tay ga vọt qua phố có vệt gió: nhanh 2 lần. Cô gái chạy trong công viên: tốc độ bình thường.",
    col(0, cham, "Chậm 4 lần", "100fps, phát 25p", K.orange) + col(1, nhanh, "Nhanh 2 lần", "25fps, phát 50p") + col(2, thuong, "Bình thường", "100fps, phát 100p"), { defs: `<g id="cho">${draw(P.dog({ run: true }), { ...q, x: 0, y: 0, s: 1, yaw: 72 })}</g>` });
}
