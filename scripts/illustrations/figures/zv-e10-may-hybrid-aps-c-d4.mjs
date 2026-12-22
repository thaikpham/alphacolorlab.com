// Gọi lại một ô: bấm MENU, vào Shoot Mode chọn MR, chọn ô M4, bấm nút giữa.
import { svg, T, B, K, INK, draw, move, rot, frame } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 226, xs = [35, 615], ys = [26, 408], { C } = P;
  const z = { x: 275 - 31.5 * 5.4, y: 122 + 50 * 5.4, s: 5.4, yaw: 0, pitch: 6, contrast: 0.6 };
  const menu = `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + draw(P.zve10(), z) + draw(move(rot(rot(P.finger(46), "x", 22), "z", -104), 31.5, 50, 18), z);
  const row = (list, on, note) => `<rect width="${w}" height="${h}" fill="#24262b"/>` + list.map((t, i) => { const x = 25 + i * 102; return `<rect x="${x}" y="62" width="92" height="100" fill="${i === on ? K.orange : "#3a3d45"}"/>` + T(t, x + 46, 129, { s: 46, w: 700, f: "#ffffff" }); }).join("") + note;
  const cell = (i, body, a, b, c = INK) => frame(xs[i % 2], ys[i >> 1], w, h, body) + B(a, xs[i % 2] + w / 2, ys[i >> 1] + h + 54, { s: 48, f: c }) + T(b, xs[i % 2] + w / 2, ys[i >> 1] + h + 108, { s: 44 });
  return svg("Bốn bước gọi lại ô nhớ trên ZV-E10: ngón tay bấm nút MENU, trong Shoot Mode chọn MR ở dãy P, A, S, M, chọn ô M4 trong dãy 1, M1, M2, M3, M4, rồi bấm nút giữa bánh xe.",
    cell(0, menu, "1. Bấm MENU", "Vào Camera Settings1") + cell(1, row(["P", "A", "S", "M", "MR"], 4, ""), "2. Shoot Mode", "Chọn MR") + cell(2, row(["1", "M1", "M2", "M3", "M4"], 4, ""), "3. Chọn ô", "M1 đến M4 nằm trên thẻ") + cell(3, `<rect width="${w}" height="${h}" fill="${C.wall}"/>` + S.pressWheel(230, 104, 5.6), "4. Bấm nút giữa", "Áp dụng ô vừa chọn"));
}
