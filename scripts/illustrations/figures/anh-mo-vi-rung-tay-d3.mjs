// Chủ thể càng nhanh thì tốc độ gợi ý càng cao: 1/30, 1/125, 1/500, 1/1000.
import { svg, T, B, M, K, draw, move, rot, scale, box } from "../kit.mjs";

export default function () {
  const X = [150, 446, 762, 1050], v = { y: 500, s: 1.72, pitch: 13 };
  const at = (i, m) => draw(m, { ...v, x: X[i] });
  const stool = [box(K.wood, [-24, 24], [32, 41], [-26, 20]), ...[[-17, -21], [17, -21], [-17, 15], [17, 15]].map(([x, z]) => box(K.wood, [x - 3.5, x + 3.5], [0, 32], [z - 3, z + 3]))];
  const seat = (yaw, x, o) => move(rot(scale([...M.person({ pose: "sit", ...o }), ...stool], 0.82), "y", yaw), x, 0, 0);
  const items = [
    [...M.slab(66), ...rot(M.person({}), "y", 16)],
    [...M.slab(84), ...seat(52, -43, { look: -18 }), ...seat(-52, 43, { look: 18, style: "short", shirt: "#3f7f86" })],
    [...M.slab(70), ...rot(M.person({ pose: "run", style: "pony", look: -10 }), "y", 58)],
    [...M.slab(66), ...move(M.pine(66), -26, 0, -6), ...move(M.pine(46), 22, 0, 14), ...move(rot(M.bird(), "y", -28), 2, 128, 0)],
  ];
  const label = [["1/30", "Đứng yên"], ["1/125", "Ngồi trò chuyện"], ["1/500", "Người chạy"], ["1/1000", "Chim bay"]];
  return svg("Tốc độ gợi ý theo chủ thể: đứng yên 1/30, ngồi trò chuyện 1/125, người chạy 1/500, chim bay 1/1000.",
    items.map((m, i) => at(i, m)).join("") + label.map(([s, n], i) => B(s, X[i], 660, { s: 68 }) + T(n, X[i], 724, { s: 42 })).join(""));
}
