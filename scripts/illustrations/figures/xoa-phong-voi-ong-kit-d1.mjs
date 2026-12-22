// Cùng máy, cùng người: nền sát sau lưng thì ảnh thấy rõ hàng cây, đẩy nền ra xa thì hàng cây nhòe đi.
import { svg, T, B, K, INK, M, draw, move, rot, box, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const { C } = P, q = { pitch: 14, contrast: 0.55 };
  const defs = `<g id="cam">${draw([box(K.key, [-4, 4], [0, 76], [-4, 4]), box(K.key, [-24, 24], [0, 5], [-20, 20])], q)}${draw(rot(P.zve10(), "y", -76), { ...q, y: -72, s: 0.95, contrast: 0.62 })}</g><g id="co">${draw(rot(M.person({ look: 14 }), "y", -66), { ...q, s: 1.12 })}</g><g id="t1">${draw(P.tree(230), q)}</g><g id="cay"><use href="#t1" transform="translate(-34 -8) scale(0.86)"/><use href="#t1" transform="translate(32 6) scale(0.74)"/></g><g id="dat">${draw([box("#a9cb87", [-376, 376], [-16, 0], [-62, 62])], q)}</g>` +
    `<g id="trees"><rect x="-40" y="196" width="430" height="120" fill="#a9cb87"/>${[[40, 0.92], [130, 1.05], [230, 0.92], [320, 1.05]].map(([x, k]) => `<use href="#t1" transform="translate(${x} 214) scale(${k})"/>`).join("")}</g><g id="mat">${draw(M.person(), { x: 175, y: 416, s: 1.9, yaw: -10, pitch: 6, contrast: 0.5 })}</g>` + blurDef("b1", 2.4) + blurDef("b2", 11);
  const strip = (y, X) => `<use href="#dat" x="406" y="${y}"/><use href="#cay" x="${X}" y="${y}"/><use href="#co" x="312" y="${y + 4}"/><use href="#cam" x="100" y="${y}"/>`;
  const span = (x0, x1, y, t, c) => `<path d="M${x0} ${y}H${x1}M${x0} ${y - 16}V${y + 16}M${x1} ${y - 16}V${y + 16}" stroke="${c}" stroke-width="8" fill="none"/>` + T(t, (x0 + x1) / 2, y + 54, { s: 44, w: 700, f: c });
  const photo = (y, f) => frame(812, y, 350, 262, `<g filter="url(#${f})"><rect x="-40" y="-40" width="430" height="350" fill="${C.air}"/><use href="#trees"/></g><use href="#mat"/>`);
  return svg("Hai cách đứng nhìn từ bên hông. Trên: hàng cây sát sau lưng người, trong ảnh cây còn khá rõ. Dưới: máy và người giữ nguyên, hàng cây lùi ra xa, trong ảnh cây nhòe hẳn.",
    strip(270, 424) + photo(40, "b1") + span(312, 424, 322, "Gần", INK) + strip(646, 690) + photo(416, "b2") + span(312, 690, 698, "Xa hơn", K.orange) + T("Nền còn rõ", 987, 354, { s: 46 }) + B("Nền nhòe", 987, 736, { s: 52, f: K.orange }), { defs });
}
