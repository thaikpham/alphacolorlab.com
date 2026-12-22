// Thang bù sáng −5..+5: màn hình chỉ hiện −3..+3, dáng người đen rõ quanh −1 đến −2.
import { svg, T, B, K, INK, M, draw } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const X = (ev) => 600 + ev * 104, w = 104, h = 250, top = 40, evs = Array.from({ length: 11 }, (_, i) => i - 5);
  const f = (id, s, b) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="${s.toFixed(3)}" intercept="${b.toFixed(3)}"/>`).join("")}</feComponentTransfer></filter>`;
  const defs = `<clipPath id="fc"><rect width="${w}" height="${h}"/></clipPath><g id="sky" clip-path="url(#fc)">${P.sunset(w, h, 176, [74, 150, 24])}</g><g id="ng" clip-path="url(#fc)">${draw([...M.person({ pose: "wave" }), ...P.nonla()], { x: 50, y: 236, s: 0.8, yaw: -10, pitch: 6, contrast: 0.5 })}</g>` +
    evs.map((e, i) => f(`t${i}`, 1.36 ** Math.min(e, 1), Math.max(0, e) * 0.13) + f(`n${i}`, e <= -1 ? 0.06 : 0.14 + 0.16 * (e + 1), e <= -1 ? 0.02 : 0.05 * (e + 1))).join("");
  const frames = evs.map((e, i) => `<g transform="translate(${X(e) - w / 2} ${top})"><g filter="url(#t${i})"><use href="#sky"/></g><g filter="url(#n${i})"><use href="#ng"/></g></g>`).join("");
  const l = X(-2) - w / 2;
  return svg("Dải mười một tấm ảnh hoàng hôn từ −5 đến +5 EV, sáng dần từ trái sang phải. Khung cam bao hai tấm ở −2 và −1, nơi người thành bóng đen mà trời còn màu. Thanh bên dưới cho biết màn hình hiện từ −3 đến +3.",
    frames + `<rect x="${X(-5) - w / 2}" y="${top}" width="${w * 11}" height="${h}" fill="none" stroke="${INK}" stroke-width="4"/><rect x="${l}" y="${top - 5}" width="${w * 2}" height="${h + 10}" fill="none" stroke="${K.orange}" stroke-width="14"/>` +
    [-5, -3, -2, -1, 0, 3, 5].map((e) => T(e > 0 ? `+${e}` : e < 0 ? `−${-e}` : "0", X(e), 352, { s: 48, w: 700, f: e === -1 || e === -2 ? K.orange : INK })).join("") +
    `<rect x="${X(-3) - w / 2}" y="400" width="${w * 7}" height="108" fill="${K.denim}"/>` + T("Màn hình hiện −3 đến +3", 600, 470, { s: 50, w: 700, f: "#ffffff" }) +
    B("Silhouette: −1 đến −2", 600, 616, { s: 62, f: K.orange }) + T("Người đen, trời còn màu", 600, 688, { s: 48 }), { defs });
}
