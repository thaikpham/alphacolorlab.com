// ZV-E10, ngược sáng: đưa mặt vào vòng đo ở giữa, khóa phơi sáng bằng AEL, rồi bố cục lại. Hai khung sau giữ nguyên độ sáng.
import { svg, T, B, K, M, draw, landDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 480, xs = [30, 420, 810];
  const girl = `<g id="girl">${draw(M.person({}), { x: 0, y: 440, s: 1.9, yaw: -10, pitch: 8, contrast: 0.5 })}</g>`;
  const scene = (x) => `<use href="#land" x="${-90 + (x - 180) * 0.6}"/><use href="#girl" x="${x}"/>`;
  const ring = `<circle cx="180" cy="178" r="52" fill="${K.orange}" fill-opacity="0.2" stroke="${K.orange}" stroke-width="9"/>`;
  const lock = `<rect y="380" width="${w}" height="100" fill="#17181b"/>${T("AEL", 180, 450, { s: 66, w: 700, f: "#ff9b5e" })}`;
  const col = (i, body, a, b) => frame(xs[i], 50, w, h, body) + B(a, xs[i] + w / 2, 636, { s: 50 }) + T(b, xs[i] + w / 2, 702);
  return svg("Ba bước đo sáng Điểm trên ZV-E10: đưa mặt vào vòng đo ở giữa khung, giữ AEL để khóa phơi sáng, rồi đưa người sang một bên và chụp.",
    col(0, scene(180) + ring, "Mặt vào giữa", "Đo đúng vào mặt") + col(1, scene(180) + lock, "Khóa sáng", "Giữ nút AEL") + col(2, scene(262), "Bố cục lại", "Rồi mới chụp"), { defs: landDef() + girl });
}
