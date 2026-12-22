// Lớp học dưới đèn tuýp nhấp nháy: chụp im lặng thì ảnh có sọc ngang, tắt đi chụp lại để so sánh.
import { svg, T, B, K, M, draw, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 10, contrast: 0.45 };
  const tube = (x) => [box(K.metal, [x - 92, x + 92], [8, 18], [-10, 10]), box("#fffdf0", [x - 84, x + 84], [-6, 8], [-7, 7]), box(K.key, [x - 92, x - 84], [-8, 18], [-10, 10]), box(K.key, [x + 84, x + 92], [-8, 18], [-10, 10])];
  const lop = `<g id="lop"><rect width="${w}" height="${h}" fill="#dfe8df"/><rect x="96" y="112" width="358" height="150" fill="${K.wood}"/><rect x="108" y="124" width="334" height="126" fill="#3f6657"/><path d="M136 160H250M136 190H300M136 220H220" stroke="#e8efe6" stroke-width="8"/>${draw([...tube(-130), ...tube(130)], { x: 275, y: 58, s: 1, pitch: -14, contrast: 0.4 })}<rect y="352" width="${w}" height="150" fill="#c7b79c"/>${draw(M.person(), { ...q, x: 176, y: 520, s: 1.6, pitch: 7 })}${draw(M.person({ style: "short", shirt: C.teal }), { ...q, x: 384, y: 520, s: 1.6, pitch: 7 })}${draw([box(K.wood, [-280, 280], [-12, 0], [-50, 60]), box("#74513a", [-270, 270], [-120, -12], [-40, 50])], { ...q, x: 275, y: 440, s: 1 })}</g>`;
  const soc = Array.from({ length: 7 }, (_, i) => `<rect y="${10 + i * 72}" width="${w}" height="34" fill="#1d2a30" opacity="0.34"/>`).join("");
  return svg("Lớp học dưới hai đèn tuýp có hai bạn ngồi bàn. Bên trái chụp im lặng đang bật, ảnh có nhiều sọc ngang tối. Bên phải tắt chụp im lặng rồi chụp lại cùng cảnh, ảnh không còn sọc.",
    frame(xs[0], 40, w, h, `<use href="#lop"/>` + soc) + frame(xs[1], 40, w, h, `<use href="#lop"/>`) +
    B("Chụp im lặng: bật", xs[0] + w / 2, 632, { s: 52 }) + T("Đèn nháy, ảnh có sọc", xs[0] + w / 2, 700) + B("Chụp im lặng: tắt", xs[1] + w / 2, 632, { s: 52, f: K.orange }) + T("Chụp lại để so sánh", xs[1] + w / 2, 700), { defs: lop });
}
