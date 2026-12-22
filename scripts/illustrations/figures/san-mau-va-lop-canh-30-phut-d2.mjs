// Ba lớp cảnh trong một khung phố: cành cây và đèn lồng gần, người đi xe ở giữa có khung lấy nét, dãy nhà xa.
import { svg, T, B, K, M, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 540, { C } = P, q = { pitch: 9, contrast: 0.5 };
  const far = draw([box(C.path, [-900, 900], [-12, 0], [-140, 1450]), ...[["#e6c77f", 150, C.brick], [C.cream, 190, "#5f5a66"], [C.rose, 156, C.brick], ["#c3cfb4", 206, C.brick], ["#e6c77f", 170, "#5f5a66"], [C.cream, 150, C.brick], [C.rose, 196, "#5f5a66"]].flatMap(([c, H, r], i) => move(P.house(136, H, c, r), -456 + i * 150, 0, -200))], { ...q, x: 570, y: 336, s: 1 });
  const hills = draw([...move(M.peak(330, 250, "#a9b7b5", 9, false), 0, 0, 0)], { x: 300, y: 300, s: 1, pitch: 4, contrast: 0.3 }) + draw(M.peak(360, 290, "#9fb0ae", 4, false), { x: 860, y: 300, s: 1, pitch: 4, contrast: 0.3 });
  const rider = draw([...P.scooter(C.teal), ...move(rot([...M.person({ pose: "sit", look: -34 }), ...P.helmet(M.POSE.sit.hd)], "y", 90), -34, 24, 0)], { ...q, x: 610, y: 452, s: 1.36, yaw: -18 });
  const near = draw([P.blob(K.moss, 120, -40, 40, 0), P.blob(C.leaf, 92, 96, -14, 30), P.blob(K.moss, 74, 30, 118, 10), P.blob(C.leaf, 64, 196, 52, 0), P.blob(K.moss, 44, 262, 12, 20)], { x: 40, y: 92, s: 1.1, contrast: 0.5 }) + draw(P.lantern(C.brick, 46), { x: 214, y: 262, s: 1.35, pitch: 6, contrast: 0.45 }) + draw(P.pot(170), { ...q, x: 96, y: 590, s: 1.45 });
  const tick = (x) => `<path d="M${x} 584V612" stroke="${K.orange}" stroke-width="9"/>`;
  return svg("Một khung phố có ba lớp: tán lá, đèn lồng và chậu cây lớn ở sát máy bên trái; người đi xe tay ga ở giữa nằm trong khung lấy nét; dãy nhà và núi nhỏ ở phía xa.",
    frame(30, 30, w, h, `<rect width="${w}" height="${h}" fill="${C.air}"/>` + hills + far + rider + P.af(478, 142, 178, 172) + near) +
    tick(190) + tick(642) + tick(1010) + B("Tiền cảnh", 190, 668, { s: 52 }) + T("Gần, lớn", 190, 732) + B("Trung cảnh", 642, 668, { s: 52, f: K.orange }) + T("Lấy nét ở đây", 642, 732) + B("Hậu cảnh", 1010, 668, { s: 52 }) + T("Xa, nhỏ", 1010, 732));
}
