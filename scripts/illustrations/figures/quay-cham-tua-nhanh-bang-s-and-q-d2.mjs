// Cùng những khung hình cô gái nhảy: dải quay dài 1 giây, dải phát dài gấp bốn.
import { svg, T, B, K, INK, M, draw } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const n = 8, W = 1120, x0 = 40, { C } = P, q = { pitch: 7, contrast: 0.5 };
  const o = (i) => { const t = i / (n - 1), y = 236 - Math.sin(t * Math.PI) * 78; return `<svg id="k${i}" width="140" height="270" viewBox="0 0 140 270"><rect width="140" height="270" fill="${C.air}"/><rect y="212" width="140" height="60" fill="#a9cb87"/><ellipse cx="70" cy="240" rx="${34 - Math.sin(t * Math.PI) * 12}" ry="7" fill="#86ad66"/><use href="#${i === 0 || i === n - 1 ? "dung" : "nhay"}" x="70" y="${y.toFixed(1)}"/></svg>`; };
  const strip = (y, w, h) => { const fw = w / n; return `<rect x="${x0 - 6}" y="${y - 24}" width="${w + 12}" height="${h + 48}" fill="${K.dark}"/>` + Array.from({ length: n }, (_, i) => `<svg x="${(x0 + i * fw + 1).toFixed(1)}" y="${y}" width="${(fw - 2).toFixed(1)}" height="${h}" viewBox="0 0 140 270" preserveAspectRatio="xMidYMid slice"><use href="#k${i}"/></svg><rect x="${(x0 + (i + 0.3) * fw).toFixed(1)}" y="${y - 17}" width="${(fw * 0.4).toFixed(1)}" height="10" fill="#ffffff"/><rect x="${(x0 + (i + 0.3) * fw).toFixed(1)}" y="${y + h + 7}" width="${(fw * 0.4).toFixed(1)}" height="10" fill="#ffffff"/>`).join(""); };
  return svg("Hai dải phim cùng những hình cô gái nhảy lên rồi đáp xuống. Dải ngắn là 1 giây lúc quay ở 100fps. Dải dài gấp bốn là 4 giây khi phát ở 25p.",
    strip(76, W / 4, 150) + B("Quay 1 giây", 364, 130, { a: "start" }) + T("100 khung hình ở 100fps", 364, 200, { a: "start" }) +
    strip(338, W, 270) + B("Phát 4 giây", x0, 716, { f: K.orange, a: "start" }) + T("Vẫn 100 khung hình đó, ở 25p", 400, 714, { a: "start", f: INK }),
    { defs: `<g id="dung">${draw(M.person(), { ...q, x: 0, y: 0, s: 0.72 })}</g><g id="nhay">${draw(M.person({ pose: "wave" }), { ...q, x: 0, y: 0, s: 0.72 })}</g>${Array.from({ length: n }, (_, i) => o(i)).join("")}` });
}
