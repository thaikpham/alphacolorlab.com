// Năm mức ISO AUTO Min. SS trên A6400: mức nhanh thì người chạy nét nhưng ISO tăng sớm, mức chậm thì người nhòe dần nhưng ISO tăng muộn.
import { svg, T, B, K, INK, M, draw, landDef, blurDef, frame, arrow } from "../kit.mjs";

export default function () {
  const w = 216, h = 400, xs = [20, 256, 492, 728, 964], sd = [0, 0, 4, 9, 17];
  const run = `<g id="run">${draw(M.person({ pose: "run", style: "pony", look: -10 }), { x: 104, y: 336, s: 1.16, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  const body = (i) => `<use href="#land" x="-160" y="-60"/><g${sd[i] ? ` filter="url(#s${i})"` : ""}><use href="#run"/></g>`;
  const name = ["FASTER", "FAST", "STD", "SLOW", "SLOWER"];
  return svg("Năm mức ISO AUTO Min. SS trên A6400 từ FASTER đến SLOWER: người chạy nét ở hai mức nhanh và nhòe dần ở hai mức chậm; mức nhanh làm ISO tăng sớm, mức chậm làm ISO tăng muộn.",
    xs.map((x, i) => frame(x, 50, w, h, body(i)) + B(name[i], x + w / 2, 526, { s: 47, ...(i === 2 && { f: K.orange }) })).join("") +
    arrow([[470, 600], [40, 600]], INK) + arrow([[730, 600], [1160, 600]], INK) +
    B("ISO tăng sớm", 250, 686, { s: 50 }) + B("ISO tăng muộn", 950, 686, { s: 50 }) + T("Ít nhòe hơn", 250, 748) + T("Ít nhiễu hơn", 950, 748),
    { defs: landDef() + run + sd.map((s, i) => (s ? blurDef(`s${i}`, `${s} 0`) : "")).join("") });
}
