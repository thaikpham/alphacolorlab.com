// Cùng chỗ đứng quay cô gái dắt chó: bật Active thì chỉ còn phần trong khung cam.
import { svg, T, B, K, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], k = 1.34, vw = w / k, vh = h / k, vx = (w - vw) / 2, vy = (h - vh) / 2 + 18;
  return svg("Cô gái chạy cùng chó trong công viên, quay từ cùng một chỗ. Khi tắt chống rung thấy đủ nhà, cây và cột đèn. Khi bật Active chỉ còn phần trong khung cam, góc quay hẹp hơn.",
    frame(xs[0], 40, w, h, `<use href="#cv"/><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="none" stroke="${K.orange}" stroke-width="9"/>`) + frame(xs[1], 40, w, h, `<g transform="scale(${k}) translate(${-vx} ${-vy})"><use href="#cv"/></g>`) +
    B("Off", xs[0] + w / 2, 632) + T("Góc quay đầy đủ", xs[0] + w / 2, 700) + B("Active", xs[1] + w / 2, 632, { f: K.orange }) + T("Góc quay hẹp hơn", xs[1] + w / 2, 700), { defs: `<g id="cv">${S.park()}</g>` });
}
