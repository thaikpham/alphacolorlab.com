// Cùng 50mm: muốn giữ f/3.5 cần lỗ gần 14 mm nên ống to và dài; ống kit chỉ mở khoảng 9 mm nên nhỏ gọn.
import { svg, T, B, K, draw, tubeZ, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, mx = -18.6, my = 31, k = 1.75;
  const desk = `<rect width="${w}" height="${h}" fill="${C.wall}"/><rect y="380" width="${w}" height="130" fill="#b98d69"/><rect y="380" width="${w}" height="12" fill="#d2a987"/>`;
  const iris = (z, d, R, c) => [tubeZ(K.dark, mx, my, [[z, R], [z - 0.6, R]], 14), tubeZ(c, mx, my, [[z - 0.8, (d / 2) * k], [z - 1.4, (d / 2) * k]], 7)];
  const big = [...P.zve10(), tubeZ(K.body, mx, my, [[-17, 34], [-40, 44]], 14), tubeZ(K.dark, mx, my, [[-40, 46], [-66, 46]], 14), tubeZ(K.metal, mx, my, [[-66, 45], [-70, 45]], 14), tubeZ(K.body, mx, my, [[-70, 45], [-104, 46]], 14), ...iris(-104.4, 14, 38, "#ffffff")];
  const kit = [...P.zve10(), ...iris(-52.4, 9, 24, K.orange)];
  const v = { x: 262, y: 420, s: 3.0, yaw: 180 + 16, pitch: 9, contrast: 0.6 };
  return svg("Hai máy ZV-E10 nhìn từ phía trước. Bên trái gắn ống to và dài, lỗ sáng màu trắng lớn khoảng 14 mm. Bên phải gắn ống kit nhỏ gọn, lỗ sáng màu cam nhỏ hơn, khoảng 9 mm.",
    frame(xs[0], 40, w, h, desk + draw(big, v)) + frame(xs[1], 40, w, h, desk + draw(kit, v)) +
    B("Giữ F3.5 ở 50mm", xs[0] + w / 2, 632, { s: 54 }) + T("Lỗ gần 14 mm, ống to", xs[0] + w / 2, 700) + B("Ống kit ở 50mm: F5.6", xs[1] + w / 2, 632, { s: 50, f: K.orange }) + T("Lỗ khoảng 9 mm, ống gọn", xs[1] + w / 2, 700));
}
