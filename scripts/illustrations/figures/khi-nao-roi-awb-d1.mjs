// Cùng một bàn cà phê dưới đèn vàng, ba lựa chọn Ưu tiên trong AWB: nhìn tách và bát trắng là thấy khác nhau.
import { svg, T, B, K, INK, M, draw, move, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, q = { pitch: 14, contrast: 0.45 };
  const scene = `<g id="quan"><rect width="${w}" height="${h}" fill="#e9e3da"/><rect y="250" width="${w}" height="14" fill="#cfc6b8"/><rect y="264" width="${w}" height="240" fill="#d9d1c5"/>${draw([box("#ffffff", [-44, 44], [-32, 32], [0, 4]), box("#8fb3a6", [-35, 35], [-24, 24], [4, 5]), P.blob("#e9e3da", 13, 8, -2, 4)], { ...q, x: 68, y: 156, pitch: 0 })}${draw(M.person(), { ...q, x: 196, y: 512, s: 1.62, yaw: -8, pitch: 8 })}${draw([box(K.wood, [-260, 260], [-14, 0], [-70, 74]), box("#74513a", [-250, 250], [-120, -14], [-60, 64])], { ...q, x: 185, y: 420, s: 1 })}${draw(P.cup(), { ...q, x: 92, y: 424, s: 1.5, pitch: 24 })}${draw([...move(P.pot(50), 0, 0, 0)], { ...q, x: 306, y: 420, s: 1.25 })}${draw(P.pendant(54, 190), { ...q, x: 262, y: 104, s: 1, pitch: -8 })}</g>`;
  const col = (i, f, a, b, c = INK) => frame(xs[i], 40, w, h, `<g filter="url(#${f})"><use href="#quan"/></g>`) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  return svg("Cùng một cô gái ngồi ở bàn cà phê dưới đèn vàng, chụp với ba lựa chọn: Standard còn hơi ấm, Ambience giữ ánh vàng của đèn, White cho tách và tường trắng trông trắng.",
    col(0, "std", "Standard", "Máy tự chỉnh") + col(1, "amb", "Ambience", "Giữ ánh đèn vàng", K.orange) + col(2, "whi", "White", "Trắng ra trắng"), { defs: scene + P.tint("std", 1.02, 0.94, 0.8) + P.tint("amb", 1.05, 0.84, 0.54) + P.tint("whi", 1.02, 1.03, 1.05) });
}
