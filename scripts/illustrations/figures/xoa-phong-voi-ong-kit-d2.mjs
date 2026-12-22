// Cùng chỗ đứng: tiêu cự ngắn thấy cả phố, nền rõ; tiêu cự dài chỉ lấy phần trong ô cam, người lớn hơn và nền nhòe.
import { svg, T, B, K, M, draw, move, box, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], { C } = P, q = { pitch: 10, contrast: 0.5 };
  const street = `<rect x="-60" y="-60" width="680" height="630" fill="${C.air}"/>` + draw([box(C.path, [-520, 520], [-12, 0], [-180, 1450]), ...move(P.house(170, 190, "#e6c77f", C.brick), -210, 0, -240), ...move(P.house(150, 236, C.cream, "#5f5a66"), -40, 0, -246), ...move(P.house(170, 184, C.rose, C.brick), 130, 0, -240), ...move(P.house(150, 210, "#c3cfb4", C.brick), 296, 0, -244), ...move(P.tree(150), 216, 0, -140), ...move(P.tree(130), -124, 0, -130), ...move(P.lamppost(210), 58, 0, -110), ...move(P.scooter(C.teal), -226, 0, -100)], { ...q, x: 275, y: 360, s: 1 });
  const girl = draw(M.person({ pose: "wave" }), { ...q, x: 268, y: 424, s: 1.02, yaw: -10 });
  // Ô cắt giữ đúng tỷ lệ khung
  const k = 0.43, cx = 160, cy = 196;
  return svg("Cùng một chỗ đứng trên phố. Tiêu cự ngắn thấy cả dãy nhà, người nhỏ và nền rõ, ô cam đánh dấu phần tiêu cự dài sẽ lấy. Tiêu cự dài cho người lớn hơn, dãy nhà phóng to và nhòe.",
    frame(xs[0], 40, w, h, `<use href="#street"/><use href="#girl"/><rect x="${cx}" y="${cy}" width="${w * k}" height="${h * k}" fill="none" stroke="${K.orange}" stroke-width="9"/>`) +
    frame(xs[1], 40, w, h, `<g filter="url(#b)"><g transform="scale(${1 / k}) translate(${-cx} ${-cy})"><use href="#street"/></g></g><g transform="scale(${1 / k}) translate(${-cx} ${-cy})"><use href="#girl"/></g>`) +
    B("Tiêu cự ngắn", xs[0] + w / 2, 632) + T("Người nhỏ, nền rõ", xs[0] + w / 2, 700) + B("Tiêu cự dài", xs[1] + w / 2, 632, { f: K.orange }) + T("Người lớn, nền nhòe", xs[1] + w / 2, 700), { defs: `<g id="street">${street}</g><g id="girl">${girl}</g>` + blurDef("b", 10) });
}
