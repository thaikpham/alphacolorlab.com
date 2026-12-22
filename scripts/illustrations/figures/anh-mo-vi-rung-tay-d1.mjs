// Ba dấu vết nhòe trên cùng một cảnh: rung tay (cả khung lệch một hướng), chủ thể chạy (chỉ người nhòe), hụt nét (toàn ảnh mềm).
import { svg, T, B, M, draw, landDef, blurDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 500, y = 50, xs = [30, 420, 810], cx = w / 2;
  const run = `<g id="run">${draw(M.person({ pose: "run", style: "pony", look: -10 }), { x: 172, y: 440, s: 1.75, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  const still = `<g id="still">${draw(M.person({}), { x: 180, y: 446, s: 1.85, yaw: 12, pitch: 10, contrast: 0.5 })}</g>`;
  const scene = `<use href="#land" x="-90"/>`;
  const shake = `<g transform="rotate(-35 ${cx} ${h / 2})"><g filter="url(#smear)"><g transform="rotate(35 ${cx} ${h / 2})">${scene}<use href="#still"/></g></g></g>`;
  const moving = `${scene}<g filter="url(#dash)"><use href="#run" x="-26" opacity="0.55"/><use href="#run"/></g>`;
  const soft = `<g filter="url(#soft)">${scene}<use href="#still"/></g>`;
  const col = (i, content, a, b) => `${frame(xs[i], y, w, h, content)}${B(a, xs[i] + cx, 636, { s: 50 })}${T(b, xs[i] + cx, 698)}`;
  return svg("Ba kiểu ảnh nhòe: rung tay làm cả khung lệch theo một hướng, chủ thể chạy chỉ làm người nhòe trên nền sắc, hụt nét làm toàn ảnh mềm.",
    col(0, shake, "Rung tay", "Cả khung lệch") + col(1, moving, "Chủ thể chạy", "Chỉ người nhòe") + col(2, soft, "Hụt nét", "Toàn ảnh mềm"),
    { defs: landDef() + run + still + blurDef("smear", "19 0") + blurDef("dash", "13 0") + blurDef("soft", 6) });
}
