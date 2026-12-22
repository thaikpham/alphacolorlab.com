// Thước M.M.: 0 ở giữa, phía dương sáng hơn, phía âm tối hơn. Ba tấm ảnh đứng đúng vị trí của chúng trên thước.
import { svg, T, B, K, INK, landDef, whoDef, frame } from "../kit.mjs";

export default function () {
  const w = 340, h = 370, xs = [40, 430, 820], cx = xs.map((x) => x + w / 2), y = 520;
  const lift = (id, s) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="${s}"/>`).join("")}</feComponentTransfer></filter>`;
  const shot = `<g transform="translate(-24 0) scale(0.727)"><use href="#land"/><use href="#who"/></g>`;
  // Vạch lớn mỗi EV, vạch nhỏ mỗi 1/3 EV
  const step = (cx[2] - cx[0]) / 4;
  const ticks = Array.from({ length: 13 }, (_, i) => { const x = cx[0] + (i * step) / 3, big = i % 3 === 0; return `<rect x="${(x - (big ? 4 : 2.5)).toFixed(1)}" y="${big ? y : y + 22}" width="${big ? 8 : 5}" height="${big ? 60 : 38}" fill="${INK}"/>`; }).join("");
  return svg("Thước M.M. với số 0 ở giữa: phía âm ảnh tối hơn, ở 0 ảnh vừa sáng, phía dương ảnh sáng hơn. Kim cam đang ở 0.",
    frame(xs[0], 50, w, h, `<g filter="url(#lo)">${shot}</g>`) + frame(xs[1], 50, w, h, shot) + frame(xs[2], 50, w, h, `<g filter="url(#hi)">${shot}</g>`) +
    `<rect x="${xs[2] + 1.5}" y="51.5" width="${w - 3}" height="${h - 3}" fill="none" stroke="${INK}" stroke-width="3"/>` +
    `<polygon points="${cx[1] - 30},450 ${cx[1] + 30},450 ${cx[1]},506" fill="${K.orange}"/>` + ticks + `<rect x="${cx[0] - 4}" y="${y + 56}" width="${cx[2] - cx[0] + 8}" height="8" fill="${INK}"/>` +
    ["−2", "0", "+2"].map((t, i) => B(t, cx[i], 660, { s: 62, ...(i === 1 && { f: K.orange }) })).join("") + ["Tối hơn", "Vừa sáng", "Sáng hơn"].map((t, i) => T(t, cx[i], 730)).join(""),
    { defs: landDef() + whoDef() + lift("lo", 0.25) + lift("hi", 3.4) });
}
