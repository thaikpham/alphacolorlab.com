// Ba bước của chế độ M trên cùng một cảnh, mỗi bước sửa đúng một thứ: khẩu lo vùng nét, tốc lo chuyển động, ISO lo độ sáng.
import { svg, T, B, M, draw, landDef, blurDef, frame } from "../kit.mjs";

export default function () {
  const w = 360, h = 480, y = 50, xs = [30, 420, 810];
  const run = `<g id="run">${draw(M.person({ pose: "run", style: "pony", look: -10 }), { x: 172, y: 430, s: 1.75, yaw: 58, pitch: 10, contrast: 0.5 })}</g>`;
  const dim = `<filter id="dim" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="0.3"/>`).join("")}</feComponentTransfer></filter>`;
  const back = `<use href="#land" x="-90" filter="url(#far)"/>`;
  const smear = `<g filter="url(#dash)"><use href="#run"/></g>`;
  const col = (i, body, a, b) => frame(xs[i], y, w, h, body) + B(`${i + 1}. ${a}`, xs[i] + w / 2, 640) + T(b, xs[i] + w / 2, 708);
  return svg("Ba bước ở chế độ M trên cùng một cảnh: chọn khẩu để nền mờ, chọn tốc để người chạy hết nhòe, rồi tăng ISO để ảnh đủ sáng.",
    col(0, `<g filter="url(#dim)">${back}${smear}</g>`, "Khẩu", "Vùng nét") + col(1, `<g filter="url(#dim)">${back}<use href="#run"/></g>`, "Tốc", "Chuyển động") + col(2, `${back}<use href="#run"/>`, "ISO", "Độ sáng"),
    { defs: landDef() + run + dim + blurDef("far", 9) + blurDef("dash", "13 0") });
}
