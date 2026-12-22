// Ba dạng histogram dưới đúng tấm ảnh sinh ra nó: dồn mép phải, dồn mép trái, trải ở giữa.
import { svg, T, B, K, INK, landDef, whoDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 340, xs = [30, 420, 810];
  const exp = (id, s, b) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="${s}" intercept="${b}"/>`).join("")}</feComponentTransfer></filter>`;
  const shot = `<g transform="scale(${w / 540})"><use href="#land"/><use href="#who"/></g>`;
  // Chín cột, cột chạm mép tô cam
  const hist = (x, v, hot) => `<g transform="translate(${x} 420)">${v.map((k, i) => `<rect x="${i * 40}" y="${200 - k * 2}" width="36" height="${k * 2}" fill="${i === hot ? K.orange : INK}"/>`).join("")}<rect y="200" width="356" height="6" fill="${INK}"/></g>`;
  const cols = [
    ["Cháy sáng", "Dồn mép phải", "hi", [2, 3, 5, 9, 16, 26, 40, 62, 98], 8],
    ["Mất vùng tối", "Dồn mép trái", "lo", [98, 62, 40, 26, 16, 9, 5, 3, 2], 0],
    ["Đủ chi tiết", "Trải ở giữa", "", [5, 18, 40, 64, 80, 68, 44, 20, 6], -1],
  ];
  return svg("Ba tấm ảnh và histogram của chúng: cháy sáng thì đồ thị dồn mép phải, mất vùng tối thì dồn mép trái, đủ chi tiết thì trải ở giữa.",
    cols.map(([a, b, f, v, hot], i) => frame(xs[i], 40, w, h, f ? `<g filter="url(#${f})">${shot}</g>` : shot) + `<rect x="${xs[i] + 1.5}" y="41.5" width="${w - 3}" height="${h - 3}" fill="none" stroke="${INK}" stroke-width="3"/>` + hist(xs[i], v, hot) + B(a, xs[i] + w / 2, 700, { s: 50 }) + T(b, xs[i] + w / 2, 758)).join(""),
    { defs: landDef() + whoDef() + exp("hi", 1.75, 0.14) + exp("lo", 0.32, -0.03) });
}
