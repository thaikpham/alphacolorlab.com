// Cùng một người ở ba góc máy: góc cao người nhỏ lại và nền là mặt đất, góc thấp người lớn lên và nền là trời.
import { svg, T, B, K, M, draw, move, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, c = { contrast: 0.5 };
  const girl = () => M.person({ pose: "wave" });
  // Sân gạch hai màu nhìn từ trên
  const tiles = Array.from({ length: 80 }, (_, i) => { const x = (i % 10) - 5, z = Math.floor(i / 10) - 4; return box((x + z) & 1 ? "#d9c7a6" : "#e8dcc3", [x * 78, x * 78 + 76], [-6, 0], [z * 78, z * 78 + 76]); });
  const high = `<rect width="${w}" height="${h}" fill="#cbb78f"/>` + draw([...tiles, ...move(P.pot(60), -118, 0, -110), ...move(P.pot(60), 122, 0, 96), ...move(P.bench(110), 96, 0, -130), ...girl()], { ...c, x: 185, y: 316, s: 1.0, pitch: 58, yaw: -6 });
  const eye = `<rect width="${w}" height="${h}" fill="${C.air}"/>` + draw([P.lawn(), ...move(P.house(150, 150, C.cream, C.brick), 118, 0, -230), ...move(P.tree(210), -128, 0, -190)], { ...c, x: 185, y: 352, s: 1, pitch: 10 }) + draw(girl(), { ...c, x: 185, y: 520, s: 2.2, yaw: -8, pitch: 4 });
  const low = `<rect width="${w}" height="${h}" fill="#bfdcea"/>` + draw(P.cloud(1.1), { x: 84, y: 120, pitch: -10 }) + draw(P.cloud(0.8), { x: 318, y: 250, pitch: -10 }) + draw(girl(), { ...c, x: 185, y: 560, s: 2.7, yaw: -8, pitch: -30 });
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54 }) + T(b, xs[i] + w / 2, 694);
  return svg("Cùng một cô gái ở ba góc máy: góc cao người nhỏ lại trên nền sân gạch, ngang mắt người trước nhà và cây, góc thấp người lớn lên trên nền trời.",
    col(0, high, "Góc cao", "Nhỏ lại, nền đất") + col(1, eye, "Ngang mắt", "Gần gũi") + col(2, low, "Góc thấp", "Lớn lên, nền trời"));
}
