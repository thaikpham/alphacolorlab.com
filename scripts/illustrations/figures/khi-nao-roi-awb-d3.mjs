// Quán lúc chiều tối: đo theo đèn vàng thì mặt trung tính và cửa sổ xanh đậm; đo theo cửa sổ thì mặt cam.
import { svg, T, B, K, INK, M, draw, move, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 12, contrast: 0.45 };
  const out = `<g id="ngoai"><rect x="40" y="60" width="290" height="260" fill="#d5dde3"/>${draw([...move(P.house(90, 120, "#b9c2ca", "#8f99a3"), -92, 0, -40), ...move(P.house(80, 160, "#aab5bf", "#8f99a3"), 0, 0, -60), ...move(P.house(96, 104, "#c3cbd1", "#8f99a3"), 92, 0, -40)], { ...q, x: 185, y: 316, s: 1, pitch: 4 })}</g>`;
  const inn = `<g id="trong"><path d="M0 0H${w}V${h}H0ZM52 72V308H318V72Z" fill="#e6ddd0" fill-rule="evenodd"/><path d="M40 60H330V320H40ZM56 76V304H176V76ZM194 76V304H314V76Z" fill="#8a6244" fill-rule="evenodd"/>${draw(M.person(), { ...q, x: 352, y: 540, s: 1.78, yaw: -14, pitch: 6 })}${draw([box(K.wood, [-340, 340], [-14, 0], [-60, 74]), box("#74513a", [-330, 330], [-120, -14], [-50, 64])], { ...q, x: 275, y: 436, s: 1 })}${draw(P.cup(), { ...q, x: 176, y: 440, s: 1.45, pitch: 22 })}${draw(P.pendant(60, 190), { ...q, x: 440, y: 104, s: 1, pitch: -8 })}</g>`;
  const side = (i, a, b, f, g, c = INK) => frame(xs[i], 40, w, h, `<g filter="url(#${f})"><use href="#ngoai"/></g><g filter="url(#${g})"><use href="#trong"/></g>`) + B(a, xs[i] + w / 2, 632, { s: 54, f: c }) + T(b, xs[i] + w / 2, 700);
  return svg("Cô gái ngồi dưới đèn vàng trước cửa sổ lúc chiều tối. Bên trái đo theo đèn vàng: da mặt trung tính, cửa sổ xanh đậm. Bên phải đo theo cửa sổ: cửa sổ trung tính, da mặt ngả cam.",
    side(0, "Đo theo đèn vàng", "Mặt gần trung tính", "xanh", "chuan", K.orange) + side(1, "Đo theo cửa sổ", "Mặt ngả cam", "chuan", "cam"), { defs: out + inn + P.tint("xanh", 0.42, 0.62, 0.92) + P.tint("chuan", 1, 1, 1) + P.tint("cam", 1.06, 0.72, 0.36) });
}
