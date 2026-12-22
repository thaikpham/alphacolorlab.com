// Con đường làng chạy từ góc dưới khung kéo mắt tới người đứng ở giao điểm của lưới.
import { svg, T, B, K, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 960, h = 610, { C } = P, q = { pitch: 8, contrast: 0.5 }, gx = [w / 3, (2 * w) / 3], gy = [h / 3, (2 * h) / 3];
  const land = `<rect width="${w}" height="${h}" fill="${C.air}"/>` + draw([...move(M.peak(300, 190, "#a9b7b5", 4, false), -260, 0, 0), ...move(M.peak(340, 240, "#9fb0ae", 9, false), 260, 0, -60)], { x: 480, y: 262, s: 0.8, pitch: 4, contrast: 0.3 }) + `<rect y="240" width="${w}" height="400" fill="#a9cb87"/><path d="M0 330L620 246H0Z" fill="#c9cf6e"/><path d="M960 300L700 246H960Z" fill="#94bf74"/>`;
  // Đường thu nhỏ dần về giao điểm trên phải
  const road = `<path d="M-60 ${h}H330L676 252H646Z" fill="${C.path}"/><path d="M118 ${h}H146L664 252H658Z" fill="#f6eeda"/>`;
  // Hai hàng cây theo mép đường, càng xa càng nhỏ
  const row = [0.08, 0.2, 0.36, 0.58, 0.88].map((t, i) => { const L = -60 + (646 + 60) * (1 - t) - 40 - 170 * t, R = 712 + 250 * t, y = 252 + (h - 252) * t; return { y, g: [L, R].map((x) => draw(P.tree(150), { ...q, x, y, s: 0.32 + t * 1.7, seed: 7 + i })).join("") }; }).map((r) => r.g).join("");
  const line = `<path d="M${gx[0]} 0V${h}M${gx[1]} 0V${h}M0 ${gy[0]}H${w}M0 ${gy[1]}H${w}" stroke="#ffffff" stroke-width="5"/>`;
  return svg("Con đường làng có hai hàng cây bắt đầu ở góc dưới trái khung, chạy chéo lên người mặc áo cam đứng gần giao điểm trên bên phải của lưới 1/3.",
    frame(120, 34, w, h, land + road + row + line + draw([...M.person(), ...P.nonla()], { ...q, x: 640, y: 318, s: 0.78, yaw: -16 }) + `<path d="M96 566L560 330" stroke="${K.orange}" stroke-width="12" fill="none"/><path d="M516 318L564 328L546 374" stroke="${K.orange}" stroke-width="12" fill="none"/>`) + B("Đường dẫn từ góc khung tới chủ thể", 600, 726, { s: 50 }));
}
