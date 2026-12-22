// Dọn khung ba bước: thấy vật thừa ở mép, bước lại gần cho chúng ra khỏi khung, rồi đặt khung lấy nét lên chủ thể.
import { svg, T, B, K, M, draw, move, rot, box, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805], { C } = P, q = { pitch: 11, contrast: 0.5 };
  const back = `<rect x="-200" y="-200" width="800" height="900" fill="${C.air}"/>` + draw([P.lawn("#a9cb87", 620, -380, 760), box(C.path, [-620, 620], [-3, 1], [-60, 90]), ...move(P.tree(210), -120, 0, -230), ...move(P.tree(180), 130, 0, -260), ...move(P.tree(150), 10, 0, -340)], { ...q, x: 185, y: 356, s: 1 });
  const girl = draw(M.person({ pose: "wave" }), { ...q, x: 186, y: 440, s: 1.32, yaw: -10 });
  // Vật thừa: cột đèn mọc sau đầu, biển đỏ và người bị cắt ở mép
  const pole = draw(P.lamppost(300), { ...q, x: 190, y: 400, s: 1.1 });
  const sign = draw([box(K.wood, [-5, 5], [0, 190], [-5, 5]), box("#b23a2e", [-70, 70], [110, 200], [5, 12]), box(C.cream, [-48, 48], [164, 180], [12, 14]), box(C.cream, [-48, 20], [132, 148], [12, 14])], { ...q, x: 18, y: 420, s: 1.05 });
  const cut = draw(rot(M.person({ style: "short", shirt: C.mustard, pants: "#6d5560" }), "y", -50), { ...q, x: 366, y: 452, s: 1.4 });
  const ring = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${K.orange}" stroke-width="9"/>`;
  const near = `<g transform="translate(-122 -148) scale(1.64)"><use href="#back"/><use href="#girl"/></g>`;
  const col = (i, body, a, b) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54 }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba bước dọn khung: khoanh tròn vật thừa gồm biển đỏ, cột đèn mọc sau đầu và người bị cắt ở mép; đổi góc và bước lại gần thì chúng ra khỏi khung; cuối cùng đặt khung lấy nét lên mặt cô gái.",
    col(0, `<use href="#back"/>` + pole + sign + `<use href="#girl"/>` + cut + ring(46, 268, 74, 78) + ring(212, 84, 62, 50) + ring(344, 268, 62, 76), "Đảo mép", "Tìm vật thừa") + col(1, near, "Lại gần", "Vật thừa ra ngoài") + col(2, near + P.af(100, 146, 172, 172), "Đặt khung", "Lên chủ thể"),
    { defs: `<g id="back">${back}</g><g id="girl">${girl}</g>` });
}
