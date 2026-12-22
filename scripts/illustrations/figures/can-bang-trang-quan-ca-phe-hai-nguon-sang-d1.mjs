// Góc quán có hai nguồn sáng: nửa gần cửa sổ ngả lạnh, nửa dưới đèn trần ngả vàng, gặp nhau ngay trên bàn.
import { svg, T, B, K, M, draw, move, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 540, q = { pitch: 12, contrast: 0.45 };
  const quan = `<rect width="${w}" height="${h}" fill="#e8e2d8"/><rect y="300" width="${w}" height="16" fill="#cfc6b8"/><rect y="316" width="${w}" height="230" fill="#d8d0c4"/><rect x="60" y="50" width="300" height="270" fill="#eef5f8"/>${draw([...move(P.tree(170), -52, 0, 0), ...move(P.tree(130), 74, 0, 0)], { ...q, x: 200, y: 330, s: 1, pitch: 0 })}<path d="M60 50H360V336H60ZM78 68V318H201V68ZM219 68V318H342V68Z" fill="#8a6244" fill-rule="evenodd"/>` +
    draw(P.pendant(86, 200), { ...q, x: 846, y: 128, s: 1, pitch: -8 }) + draw([box(K.wood, [-60, 60], [0, 8], [-14, 14]), ...move(P.pot(64), 0, 8, 0)], { ...q, x: 1046, y: 224, s: 1 }) +
    draw(M.person(), { ...q, x: 590, y: 566, s: 1.86, pitch: 7 }) + draw([box(K.wood, [-460, 460], [-16, 0], [-70, 80]), box("#74513a", [-440, 440], [-140, -16], [-60, 70])], { ...q, x: 590, y: 462, s: 1 }) + draw(P.cup(), { ...q, x: 388, y: 470, s: 1.7, pitch: 24 }) + draw(P.cup(), { ...q, x: 816, y: 470, s: 1.7, pitch: 24 });
  return svg("Góc quán cà phê có cửa sổ bên trái và đèn trần vàng bên phải. Nửa bàn gần cửa sổ, tách và nửa mặt cô gái ngả xanh lạnh. Nửa bàn dưới đèn, tách và nửa mặt kia ngả vàng.",
    frame(30, 30, w, h, `<g clip-path="url(#trai)"><g filter="url(#lanh)"><use href="#quan"/></g></g><g clip-path="url(#phai)"><g filter="url(#am)"><use href="#quan"/></g></g>`) +
    B("Cửa sổ", 230, 660, { s: 56, f: "#3f6f9c" }) + T("Ánh trắng, vùng lạnh", 260, 728) + B("Đèn trần", 906, 660, { s: 56, f: K.orange }) + T("Ánh vàng, vùng ấm", 906, 728),
    { defs: `<clipPath id="trai"><path d="M0 0H640L540 ${h}H0Z"/></clipPath><clipPath id="phai"><path d="M640 0H${w}V${h}H540Z"/></clipPath><g id="quan">${quan}</g>` + P.tint("lanh", 0.8, 0.94, 1.08) + P.tint("am", 1.06, 0.86, 0.56) });
}
