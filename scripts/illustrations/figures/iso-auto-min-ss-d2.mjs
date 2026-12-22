// Trời tối dần: ISO tăng, ISO chạm tối đa, rồi máy đành chụp chậm hơn mức Min. SS nên người nhòe.
import { svg, T, B, K, INK, M, draw, landDef, blurDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 380, xs = [30, 420, 810];
  const run = `<g id="run">${draw(M.person({ pose: "run", style: "pony", look: -10 }), { x: 172, y: 346, s: 1.42, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  // Tối dần và ngả xanh như lúc trời sẩm
  const dusk = (id, [r, g, b]) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feColorMatrix values="${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0"/></filter>`;
  const body = (f, blur) => `<g filter="url(#${f})"><use href="#land" x="-90" y="-70"/><g${blur ? ' filter="url(#slow)"' : ""}><use href="#run"/></g></g>`;
  const bar = (i, k) => `<rect x="${xs[i]}" y="456" width="${w}" height="66" fill="#e7e4de"/><rect x="${xs[i]}" y="456" width="${w * k}" height="66" fill="${k === 1 ? K.orange : K.denim}"/>${T("ISO", xs[i] + 22, 506, { s: 44, w: 700, f: "#ffffff", a: "start" })}`;
  const col = (i, f, blur, k, a, b) => frame(xs[i], 50, w, h, body(f, blur)) + bar(i, k) + B(a, xs[i] + w / 2, 622, { s: 50 }) + T(b, xs[i] + w / 2, 688);
  return svg("Trời tối dần qua ba khung: ISO tăng và người vẫn nét, ISO chạm mức tối đa, rồi vẫn thiếu sáng nên máy chụp chậm hơn mức Min. SS và người bị nhòe.",
    col(0, "d0", false, 0.55, "Trời tối dần", "ISO tăng") + col(1, "d1", false, 1, "ISO tối đa", "Hết mức tăng") + col(2, "d2", true, 1, "Vẫn thiếu sáng", "Tốc độ chậm lại"),
    { defs: landDef() + run + dusk("d0", [0.62, 0.62, 0.72]) + dusk("d1", [0.3, 0.32, 0.46]) + dusk("d2", [0.14, 0.17, 0.3]) + blurDef("slow", "15 0") });
}
