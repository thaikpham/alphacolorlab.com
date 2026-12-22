// ISO 800, F4: năm mức đèn sáng tới 1; 1,4; 2; 2,8 và 4 m. Mỗi con mèo ngồi đúng khoảng cách của một mức.
import { svg, T, B, K, INK, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 500, { C } = P, q = { pitch: 10, contrast: 0.5 }, X = (m) => 96 + 252 * m;
  const L = [["1/16", 1, "1 m", "#d59a5b"], ["1/8", 1.4, "1,4 m", "#8d8a86"], ["1/4", 2, "2 m", "#e4d3b8"], ["1/2", 2.8, "2,8 m", "#6f5a4c"], ["1/1", 4, "4 m", "#d59a5b"]];
  const room = `<rect width="${w}" height="${h}" fill="#5d6078"/><rect y="330" width="${w}" height="180" fill="#8b7466"/><rect y="322" width="${w}" height="10" fill="#75798f"/>`;
  const beam = `<path d="M150 206L${X(4) + 70} 40V414L150 236Z" fill="#fff0bf" opacity="0.34"/>`;
  const flash = [...rot(P.zve10(), "y", -82), box(K.dark, [-10, 12], [66, 104], [-16, 16]), box("#fff6d6", [12, 15], [74, 100], [-13, 13])];
  return svg("Phòng tối, máy ảnh gắn đèn nhỏ ở bên trái chiếu sang phải. Năm con mèo ngồi ở 1; 1,4; 2; 2,8 và 4 mét, ứng với mức đèn 1/16, 1/8, 1/4, 1/2 và 1/1. Khoảng dưới 1 mét tô xám.",
    B("ISO 800, F4: đèn sáng tới đâu", 600, 74, { s: 54 }) + frame(30, 108, w, h, room + `<rect x="0" y="340" width="${X(1) - 34}" height="170" fill="#3a3d45" opacity="0.55"/>` + beam + draw([box(K.key, [-4, 4], [0, 122], [-4, 4]), box(K.key, [-28, 28], [0, 5], [-22, 22])], { ...q, x: 84, y: 420, s: 1.05 }) + draw(flash, { ...q, x: 84, y: 296, s: 0.98, contrast: 0.62 }) +
      L.map(([, m, , c], i) => draw(rot(P.cat({ c }), "y", -42), { ...q, x: X(m), y: 404 + (i % 2) * 8, s: 1.0 })).join("") + L.map(([p, m]) => T(p, X(m), 268, { s: 46, w: 700, f: "#ffffff" })).join("")) +
    L.map(([, m, d]) => T(d, 30 + X(m), 664, { s: 42, w: 700, f: INK })).join("") + T("Tăng một mức đèn: xa thêm 1,4 lần", 600, 748, { s: 50, w: 700, f: K.orange }));
}
