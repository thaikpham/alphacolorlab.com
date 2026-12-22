// Bảy mức bù sáng của cùng biển neon, −3 đến +3: bắt đầu thử ở −1.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const n = S.neon(), w = 163, h = 330, X = (e) => 600 + e * w, evs = [-3, -2, -1, 0, 1, 2, 3];
  const f = (id, s, b, k = [1, 1, 1]) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feComponentTransfer>${["R", "G", "B"].map((c, i) => `<feFunc${c} type="linear" slope="${(s * k[i]).toFixed(3)}" intercept="${b.toFixed(3)}"/>`).join("")}</feComponentTransfer></filter>`;
  const defs = `<g id="nen">${n.nen}</g><g id="bien">${n.bien}</g>` + evs.map((e, i) => f(`n${i}`, 0.62 * 1.55 ** e, Math.max(0, e) * 0.06, [0.62, 0.7, 0.95]) + f(`b${i}`, e < 0 ? [0.42, 0.68, 0.95][e + 3] : 1 + e * 0.35, Math.max(0, e + 0.4) * 0.16)).join("");
  const one = evs.map((e, i) => frame(X(e) - w / 2, 40, w, h, `<g transform="translate(-226 -6) scale(0.54)"><g filter="url(#n${i})"><use href="#nen"/></g><g filter="url(#b${i})"><use href="#bien"/></g></g>`)).join("");
  return svg("Bảy tấm cùng một biển neon trên phố đêm, sáng dần từ −3 đến +3 EV. Tấm ở −1 có viền cam: biển còn rõ nét chữ mà phố vẫn thấy được. Từ +1 trở lên biển cháy sáng.",
    one + `<rect x="${X(-1) - w / 2}" y="36" width="${w}" height="${h + 8}" fill="none" stroke="${K.orange}" stroke-width="14"/>` + evs.map((e) => T(e > 0 ? `+${e}` : e < 0 ? `−${-e}` : "0", X(e), 432, { s: 52, w: 700, f: e === -1 ? K.orange : INK })).join("") +
    T("Tối hơn", 30, 506, { a: "start" }) + T("Sáng hơn", 1170, 506, { a: "end" }) + B("Bắt đầu ở −1.0 EV", 600, 612, { s: 62, f: K.orange }) + T("Viền biển còn cháy thì giảm thêm", 600, 686, { s: 48 }), { defs });
}
