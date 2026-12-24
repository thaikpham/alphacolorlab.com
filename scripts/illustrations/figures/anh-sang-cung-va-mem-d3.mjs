// Hai cách biến đèn nhỏ thành nguồn lớn: chiếu xuyên tấm tản, hoặc hắt vào mảng tường trắng.
import { svg, B, T, draw, arrow, K, M, box, rot, move } from "../kit.mjs";
import * as L from "../studio.mjs";
const nguoi = (x, yaw) => draw(M.person({ style: "pony", look: -yaw * 0.4 }), { x, y: 640, s: 1.75, yaw, pitch: 5, contrast: 0.45 });
const den = (x, y, yaw) => draw([...L.reflector(28)], { x, y, s: 1.05, yaw, pitch: 6 }) + draw(L.stand(330, 0), { x, y: y + 4, s: 1.05, pitch: 6 });
export default () => svg("Đèn nhỏ chiếu xuyên tấm vải tản và đèn nhỏ hắt vào tường trắng, cả hai thành mảng sáng lớn chiếu vào người mẫu",
  `<path d="M96 262L262 140V500L96 318Z" fill="${L.LIT}"/><path d="M286 140L440 330V430L286 500Z" fill="${L.LIT}" opacity="0.6"/>`
  + den(80, 290, 82) + draw([box("#fffaf0", [-8, 8], [0, 380], [-90, 90]), box(K.key, [-9, 9], [380, 388], [-96, 96]), box(K.key, [-9, 9], [-130, 0], [-94, -88]), box(K.key, [-9, 9], [-130, 0], [88, 94])], { x: 276, y: 510, s: 1, yaw: 24, pitch: 5 }) + nguoi(470, -34)
  + `<path d="M905 250L1130 120V500L905 296Z" fill="${L.LIT}"/><path d="M1120 120L800 330V430L1120 500Z" fill="${L.LIT}" opacity="0.6"/><path d="M1116 60L1180 30V660L1116 620Z" fill="#e9e4d9"/><path d="M1118 130L1172 112V520L1118 496Z" fill="#fff8e2"/>`
  + den(900, 272, 82) + nguoi(720, 34)
  + arrow([[330, 330], [398, 372]], K.orange) + arrow([[1080, 300], [842, 366]], K.orange)
  + B("Xuyên tấm tản", 300, 716) + T("Tấm vải thành nguồn", 300, 772) + B("Hắt vào tường", 900, 716) + T("Bức tường thành nguồn", 900, 772));
