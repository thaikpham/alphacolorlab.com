// Focus Magnifier: ô cam chọn hải đăng ở xa, bên cạnh là đúng vùng đó phóng to để xem độ nét.
import { svg, T, B, K, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], k = 0.3, bw = w * k, bh = h * k, bx = 326, by = 98;
  return svg("Bên trái là cảnh biển đêm có hải đăng nhỏ ở xa, ô cam bao quanh ngọn đèn. Bên phải là đúng vùng trong ô cam được phóng to để kiểm tra độ nét.",
    frame(xs[0], 40, w, h, `<use href="#den"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${K.orange}" stroke-width="10"/>`) +
    frame(xs[1], 40, w, h, `<g transform="scale(${(1 / k).toFixed(4)}) translate(${-bx} ${-by})"><use href="#den"/></g>`) + `<rect x="${xs[1]}" y="40" width="${w}" height="${h}" fill="none" stroke="${K.orange}" stroke-width="10"/>` +
    B("Chọn vùng", xs[0] + w / 2, 632) + T("Trong cả khung hình", xs[0] + w / 2, 700) + B("Phóng to", xs[1] + w / 2, 632, { f: K.orange }) + T("Xem đã nét chưa", xs[1] + w / 2, 700), { defs: `<g id="den">${S.lighthouse()}</g>` });
}
