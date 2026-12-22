// Phạm vi bù sáng trên ZV-E10: cài đặt −5..+5, khi chụp ảnh −3..+3, khi quay phim −2..+2.
import { svg, T, K, INK, M, draw } from "../kit.mjs";

export default function () {
  const X = (ev) => 600 + ev * 104, w = 104, h = 190, top = 44;
  const face = `<clipPath id="fc"><rect width="${w}" height="${h}"/></clipPath><g id="face" clip-path="url(#fc)"><rect width="${w}" height="${h}" fill="${K.sky}"/><path d="M0 128L52 84L${w} 134V${h}H0Z" fill="${K.sage}"/>${draw(M.person({}), { x: 52, y: 236, s: 1.02, yaw: -14, pitch: 7, contrast: 0.5 })}</g>`;
  const evs = Array.from({ length: 11 }, (_, i) => i - 5);
  const fil = evs.map((ev) => { const s = ev > 0 ? 1 : (1.42 ** ev).toFixed(3), b = ev > 0 ? (ev * 0.135).toFixed(3) : 0, f = (c) => `<feFunc${c} type="linear" slope="${s}" intercept="${b}"/>`; return `<filter id="e${ev + 5}" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${f("R")}${f("G")}${f("B")}</feComponentTransfer></filter>`; }).join("");
  const frames = evs.map((ev) => `<g transform="translate(${X(ev) - w / 2} ${top})"><g filter="url(#e${ev + 5})"><use href="#face"/></g></g>`).join("");
  const ticks = [-5, -3, -2, 0, 2, 3, 5].map((ev) => T(ev > 0 ? `+${ev}` : ev < 0 ? `−${-ev}` : "0", X(ev), 300, { s: 46, w: 700, f: INK })).join("");
  const bar = (y, r, name, c) => `<rect x="${X(-r) - w / 2}" y="${y}" width="${X(r) - X(-r) + w}" height="112" fill="${c}"/>${T(name, 600, y + 73, { s: 50, w: 700, f: "#ffffff" })}`;
  return svg("Phạm vi bù sáng trên ZV-E10: cài đặt từ −5 đến +5 EV, khi chụp ảnh từ −3 đến +3 EV, khi quay phim từ −2 đến +2 EV. Dải ảnh phía trên sáng dần từ −5 đến +5.",
    frames + `<rect x="${X(-5) - w / 2}" y="${top}" width="${w * 11}" height="${h}" fill="none" stroke="${INK}" stroke-width="4"/>` + ticks + bar(346, 5, "Cài đặt", K.denim) + bar(488, 3, "Khi chụp ảnh", K.orange) + bar(630, 2, "Khi quay phim", "#437a45"), { defs: face + fil });
}
