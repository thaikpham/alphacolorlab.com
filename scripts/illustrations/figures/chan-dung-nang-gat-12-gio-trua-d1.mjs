// Bóng râm mở: tường cao chắn nắng trưa, cô gái đứng sâu trong bóng, trời mở phía trước là nguồn sáng mềm.
import { svg, T, B, K, M, draw, move, rot, box, frame, arrow } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 1140, h = 540, { C } = P, q = { pitch: 9, contrast: 0.5 };
  const ray = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; return `<path d="M${(1040 + Math.cos(a) * 70).toFixed(0)} ${(84 + Math.sin(a) * 70).toFixed(0)}L${(1040 + Math.cos(a) * 96).toFixed(0)} ${(84 + Math.sin(a) * 96).toFixed(0)}" stroke="#ffe9a0" stroke-width="12"/>`; }).join("");
  const bg = `<rect width="${w}" height="${h}" fill="#bfdcea"/>${ray}<circle cx="1040" cy="84" r="54" fill="#fff3c8"/>` + draw(P.cloud(1.4), { ...q, x: 190, y: 104 }) + draw(P.cloud(0.8), { ...q, x: 430, y: 66 }) + `<rect y="392" width="${w}" height="160" fill="#eed9a6"/>`;
  // Tường và mái hiên, bóng đổ về phía máy
  const wall = `<path d="M540 540L640 398H930L900 540Z" fill="#a98f74"/>` + draw([box("#e6c77f", [-150, 150], [0, 330], [-40, 0]), box(C.brick, [-172, 172], [330, 346], [-60, 40]), box(C.teal, [40, 104], [130, 230], [0, 5]), ...move(P.pot(80), 116, 0, 30)], { ...q, x: 806, y: 420, s: 1 });
  return svg("Buổi trưa, mặt trời ở trên cao sau bức tường vàng. Cô gái đứng sâu trong bóng tường, mặt sáng đều nhờ ánh sáng mềm từ khoảng trời mở bên trái. Máy ảnh đặt phía ngoài bóng.",
    frame(30, 30, w, h, bg + wall + draw(rot(M.person({ look: 16 }), "y", -34), { ...q, x: 722, y: 494, s: 1.62 }) + draw([box(K.key, [-4, 4], [0, 92], [-4, 4]), box(K.key, [-30, 30], [0, 5], [-24, 24])], { ...q, x: 330, y: 500, s: 1.3 }) + draw(rot(P.zve10(), "y", -72), { ...q, x: 330, y: 386, s: 1.25, contrast: 0.62 }) + arrow([[424, 150], [610, 250]], K.orange, 28)) +
    B("Trời mở", 246, 660, { s: 54, f: K.orange }) + T("Ánh sáng mềm", 246, 728) + B("Đứng sâu trong bóng", 772, 660, { s: 54 }) + T("Tường chắn nắng gắt", 772, 728));
}
