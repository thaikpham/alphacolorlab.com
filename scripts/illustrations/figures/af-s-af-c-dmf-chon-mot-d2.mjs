// Quay phim trên ZV-E10: chỉ AF liên tục và lấy nét tay chọn được, ba kiểu còn lại mờ đi.
import { svg, T, B, K, M, draw, onPlane, box, limb } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const v = { x: 318, y: 420, s: 4.5, yaw: 13, pitch: 13, contrast: 0.62 };
  const scene = `<g clip-path="url(#sc)"><rect width="300" height="200" fill="${P.C.air}"/>${draw([P.lawn("#a9cb87", 420, -300, 160), ...P.move(P.house(110, 90, P.C.cream, P.C.brick), 118, 0, -170), ...P.move(P.tree(104), -122, 0, -180), ...P.move(P.tree(110), 20, 0, -260)], { x: 150, y: 152, s: 0.86, pitch: 14, contrast: 0.5 })}${draw(M.person({ pose: "wave" }), { x: 136, y: 262, s: 1.14, yaw: -12, pitch: 7, contrast: 0.5 })}<circle cx="32" cy="30" r="15" fill="${K.orange}"/></g>`;
  // Tay cầm ba chân dưới máy
  const grip = draw([box(K.dark, [-14, 14], [-10, 0], [-12, 12]), limb(K.body, [0, -8, 0], [0, -48, 0], 10, 8.5, 8)], v);
  const row = (y, t, on) => on
    ? `<rect x="690" y="${y}" width="470" height="106" fill="${K.orange}"/>${T(t, 925, y + 71, { s: 52, w: 700, f: "#ffffff" })}`
    : `<rect x="690" y="${y}" width="470" height="82" fill="#eceae6"/>${T(t, 925, y + 57, { s: 46, f: "#7d7f86" })}`;
  return svg("Màn hình ZV-E10 đang quay phim. AF liên tục và lấy nét tay chọn được; AF một lần, AF tự động và DMF không chọn được.",
    grip + draw(P.zve10(), v) + onPlane(P.ZV_SCREEN, 300, 200, scene, v) + B("ZV-E10 quay phim", 318, 740, { s: 50 }) +
    B("Chọn được", 690, 92, { s: 50, a: "start" }) + row(118, "AF liên tục", true) + row(236, "Lấy nét tay", true) +
    T("Không chọn được", 690, 432, { s: 46, a: "start" }) + row(456, "AF một lần") + row(550, "AF tự động") + row(644, "DMF"),
    { defs: `<clipPath id="sc"><rect width="300" height="200"/></clipPath>` });
}
