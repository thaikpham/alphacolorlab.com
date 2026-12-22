// Sàn nhảy: màn trập mở, nền ghi vệt mờ, flash nổ ở cuối làm cô gái rõ nét.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  const mo = (list) => list.map((x, i) => `<use href="#nhay" x="${x}" y="440" opacity="${0.24 + i * 0.05}"/>`).join("");
  const col = (i, body, a, b, c = INK) => frame(xs[i], 40, w, h, `<use href="#san"/>${body}`) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694, { s: 42 });
  return svg("Ba thời điểm trên sàn nhảy. Màn trập mở, cô gái mới là một bóng mờ bên trái. Cô gái chạy sang phải để lại vệt mờ. Flash nổ ở cuối, cô gái rõ nét ở bên phải, vệt nằm phía sau.",
    col(0, mo([80]), "Màn trập mở", "Phơi sáng bắt đầu") + col(1, mo([80, 122, 164, 206]), "Nền ghi vệt", "Chủ thể di chuyển") + col(2, mo([80, 122, 164, 206]) + `<use href="#nhay" x="262" y="440"/>` + S.burst(70, 112, 50), "Flash nổ", "Màn trập sắp đóng", K.orange), { defs: `<g id="san">${S.dance()}</g><g id="nhay">${S.sideRun()}</g>` });
}
