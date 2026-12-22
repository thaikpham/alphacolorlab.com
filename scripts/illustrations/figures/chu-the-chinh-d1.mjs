// Vùng lấy nét đặt lên bà bán chè, người qua lại là vai phụ nằm ngoài khung.
import { svg, T, B, K, M, draw, move, rot, box, onPlane } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const { C } = P, v = { x: 612, y: 606, s: 7.9, yaw: 9, pitch: 10, contrast: 0.62 }, q = { pitch: 11, contrast: 0.5 };
  const scene = `<g clip-path="url(#sc)"><rect width="300" height="202" fill="${C.air}"/>` +
    draw([box(C.path, [-420, 420], [-14, -3], [-160, 620]), ...move(P.house(150, 170, C.cream, C.brick), -170, 0, -220), ...move(P.house(140, 210, "#c3cfb4", "#5f5a66"), -18, 0, -226), ...move(P.house(150, 168, C.rose, C.brick), 134, 0, -220), ...move(P.tree(150), 236, 0, -130)], { ...q, x: 150, y: 132, s: 0.56 }) +
    draw(rot(M.person({ style: "short", shirt: "#6f8a9c", pants: "#5d5a52" }), "y", 40), { ...q, x: 34, y: 158, s: 0.52 }) + draw(rot(M.person({ style: "pony", shirt: C.mustard, pants: "#6d5560" }), "y", -40), { ...q, x: 268, y: 164, s: 0.54 }) +
    draw(move([...M.person({ hair: "#b9b4ae", shirt: K.orange }), ...P.nonla()], -18, 0, -60), { ...q, x: 158, y: 184, s: 0.72, yaw: 10 }) + draw([...P.cart(), ...move(P.parasol(222, 92, C.teal, C.cream), 74, 0, -40)], { ...q, x: 158, y: 184, s: 0.72, yaw: 10 }) + P.af(105, 34, 66, 66, K.orange, 5) + "</g>";
  return svg("Màn hình ZV-E10 chụp một con phố: khung lấy nét màu cam đặt lên bà bán chè đội nón lá, hai người qua đường là vai phụ nằm ngoài khung.",
    draw(P.zve10(), v) + onPlane(P.ZV_SCREEN, 300, 202, scene, v) + B("Khung đặt lên chủ thể chính", 600, 718, { s: 54 }) + T("Người qua đường là vai phụ, nằm ngoài khung", 600, 776, { s: 43 }), { defs: `<clipPath id="sc"><rect width="300" height="202"/></clipPath>` });
}
