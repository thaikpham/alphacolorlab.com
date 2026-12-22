// Cùng chỗ đứng, ba mức phóng 1,4×, 2,8× và 5,7×: zoom số tới gần nhất nhưng ảnh mềm đi.
import { svg, T, B, K, INK, M, draw, move, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, q = { pitch: 8, contrast: 0.5 };
  // Cảnh gốc 1×: cô gái đứng trên đồi ở (185, 300), cao khoảng 50
  const doi = `<g id="doi"><rect x="-400" y="-400" width="1200" height="1300" fill="${C.air}"/>${draw([...move(M.peak(330, 210, "#a9b7b5", 4, false), -150, 0, 0), ...move(M.peak(360, 260, "#9fb0ae", 9, false), 170, 0, -60)], { x: 185, y: 330, s: 0.72, pitch: 4, contrast: 0.3 })}<path d="M-100 330Q60 292 185 296T470 340V900H-100Z" fill="#a9cb87"/><path d="M-100 410Q120 360 470 420V900H-100Z" fill="#8fbf6b"/>${draw(M.pine(120), { ...q, x: 122, y: 312, s: 0.42 })}${draw(M.pine(150), { ...q, x: 246, y: 316, s: 0.42 })}${draw(P.house(110, 76, C.cream, C.brick), { ...q, x: 60, y: 326, s: 0.4 })}</g><g id="nho">${draw(M.person({ pose: "wave" }), { ...q, x: 185, y: 326, s: 0.262, yaw: -10 })}</g>`;
  const at = (k, f) => `<g${f ? ` filter="url(#${f})"` : ""}><g transform="translate(185 250) scale(${k}) translate(-185 -300)"><use href="#doi"/><use href="#nho"/></g></g>`;
  const col = (i, k, f, a, b, c = INK) => frame(xs[i], 40, w, h, at(k, f)) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba tấm cùng một chỗ đứng nhìn về cô gái trên đồi xa. Zoom quang học khoảng 1,4 lần cô gái còn nhỏ, zoom rõ nét khoảng 2,8 lần lớn hơn và vẫn nét, zoom số khoảng 5,7 lần lớn nhất nhưng ảnh mềm.",
    col(0, 1.4, "", "Quang học", "Khoảng 1,4×") + col(1, 2.8, "", "Rõ nét", "Khoảng 2,8×", K.orange) + col(2, 5.7, "mem", "Zoom số", "5,7×, ảnh mềm đi"), { defs: doi + blurDef("mem", 3.4) });
}
