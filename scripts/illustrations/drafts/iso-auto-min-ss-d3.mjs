// ZV-E10 ở chế độ S: từ trưa tới tối, tốc độ giữ nguyên nên người luôn nét, chỉ ISO đổi trong dải đã đặt.
import { svg, T, B, K, INK, M, draw, landDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 330, xs = [30, 420, 810];
  const run = `<g id="run">${draw(M.person({ pose: "run", style: "pony", look: -10 }), { x: 172, y: 306, s: 1.28, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  const tint = (id, [r, g, b]) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feColorMatrix values="${r} 0 0 0 0 0 ${g} 0 0 0 0 0 ${b} 0 0 0 0 0 1 0"/></filter>`;
  const body = (f) => `<g${f ? ` filter="url(#${f})"` : ""}><use href="#land" x="-90" y="-100"/><use href="#run"/></g>`;
  const col = (i, f, k, t) => frame(xs[i], 40, w, h, body(f)) + `<rect x="${xs[i] + 115}" y="${700 - k}" width="130" height="${k}" fill="${K.denim}"/>` + T(t, xs[i] + w / 2, 762, { s: 46 });
  return svg("Ba khung từ trưa tới tối ở chế độ S trên ZV-E10: tốc độ giữ nguyên nên người chạy luôn nét, còn cột ISO cao dần trong dải đã đặt.",
    col(0, "", 40, "Trưa") + col(1, "eve", 104, "Chiều") + col(2, "night", 176, "Tối") +
    `<rect x="30" y="394" width="1140" height="88" fill="${K.orange}"/>` + T("Tốc độ giữ nguyên", 600, 455, { s: 52, w: 700, f: "#ffffff" }) + B("ISO", 78, 690, { s: 50, f: INK }),
    { defs: landDef() + run + tint("eve", [1, 0.66, 0.42]) + tint("night", [0.24, 0.3, 0.55]) });
}
