// Cùng một khuôn chàng trai: Screen cho rừng thông hiện trong bóng, Multiply cho rừng hiện ở nền trắng.
import { svg, T, B, K, M, frame, draw } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], q = { pitch: 6, contrast: 0.4 };
  const rung = [[20, 200, 300], [106, 230, 316], [190, 200, 300], [282, 230, 312], [370, 200, 300], [456, 230, 316], [534, 200, 300], [60, 240, 506], [150, 270, 512], [238, 230, 506], [326, 260, 512], [416, 240, 506], [504, 270, 512]].map(([x, a, y]) => draw(M.pine(a, "#8fa39a"), { ...q, x, y, s: 1 })).join("");
  const ghep = (mode, id) => `<g style="isolation:isolate"><use href="#khuon2"/><g style="mix-blend-mode:${mode}"><use href="#${id}"/></g></g>`;
  return svg("Hai cách ghép cùng một chàng trai tối trên nền trắng với rừng thông. Screen: rừng thông sáng hiện bên trong bóng người, nền vẫn trắng. Multiply: rừng thông xám hiện trên nền trắng, bóng người giữ tối.",
    frame(xs[0], 40, w, h, ghep("screen", "sang")) + frame(xs[1], 40, w, h, ghep("multiply", "xam")) + xs.map((x, i) => `<rect x="${x}" y="40" width="${w}" height="${h}" fill="none" stroke="${i ? "#c9ccd1" : K.orange}" stroke-width="${i ? 5 : 10}"/>`).join("") +
    B("Screen", xs[0] + w / 2, 632, { f: K.orange }) + T("Hiện trong vùng tối", xs[0] + w / 2, 700) + B("Multiply", xs[1] + w / 2, 632) + T("Hiện trong vùng sáng", xs[1] + w / 2, 700),
    { defs: `<g id="rg">${rung}</g>${P.tint("bung", 1.02, 1.06, 1.04)}<filter id="xam0" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.15"/></filter><g id="sang"><rect width="${w}" height="${h}" fill="#101c2e"/><g filter="url(#bung)"><use href="#rg"/></g></g><g id="xam"><rect width="${w}" height="${h}" fill="#ffffff"/><g filter="url(#xam0)"><use href="#rg"/></g></g>${P.tint("bong", 0.16, 0.16, 0.19)}<g id="khuon2"><rect width="${w}" height="${h}" fill="#ffffff"/><g filter="url(#bong)">${S.portrait(275, 640, 2.9, { style: "short", pose: "stand", hair: "#4a3527" })}</g></g>` });
}
