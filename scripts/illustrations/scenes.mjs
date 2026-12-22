// Cảnh dùng lại ở nhiều hình: phố neon, cắm trại đêm, hải đăng, bàn cà phê, menu Custom, ngón tay bấm bánh xe.
import { K, M, draw, move, rot, box, loft, ring, limb, extrude, onPlane } from "./kit.mjs";
import * as P from "./props.mjs";

const { C } = P;

/** Biểu tượng Custom của cân bằng trắng: ô đo nằm giữa hai tam giác. */
export const customIcon = (x, y, k = 1, c = "#ffffff") => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><rect x="-9" y="-20" width="18" height="18"/><path d="M-34 -4L-6 14L-34 32ZM34 -4L6 14L34 32Z"/></g>`;
/** Màn hình 300×202 đang chọn Custom giữa ô nắng và ô mây. */
export const wbMenu = () => `<rect width="300" height="202" fill="#24262b"/><circle cx="46" cy="101" r="15" fill="#8d929c"/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<path d="M${(46 + Math.cos(a) * 21).toFixed(1)} ${(101 + Math.sin(a) * 21).toFixed(1)}L${(46 + Math.cos(a) * 30).toFixed(1)} ${(101 + Math.sin(a) * 30).toFixed(1)}" stroke="#8d929c" stroke-width="6"/>`; }).join("")}<path d="M226 118a18 18 0 0 1 4 -36a24 24 0 0 1 45 4a16 16 0 0 1 2 32Z" fill="#8d929c"/><rect x="104" y="54" width="92" height="94" fill="${K.orange}"/>${customIcon(150, 95)}`;
/** Cận cảnh bánh xe ZV-E10, ngón tay bấm nút giữa; tâm bánh xe ở (cx, cy). */
export const pressWheel = (cx, cy, s = 6.6) => { const z = { x: cx - 38.5 * s, y: cy + 23 * s, s, yaw: 0, pitch: 6, contrast: 0.6 }; return draw(P.zve10({ wheel: K.orange }), z) + draw(move(rot(rot(P.finger(46), "x", 22), "z", -118), 38.5, 23, 20), z); };
/** Lưng ZV-E10 kèm nội dung màn hình 300×202. */
export const zvBack = (x, y, s, screen, pitch = 8) => { const v = { x, y, s, yaw: 0, pitch, contrast: 0.6 }; return draw(P.zve10(), v) + onPlane(P.ZV_SCREEN, 300, 202, `<svg width="300" height="202">${screen}</svg>`, v); };
/** Chỉ phần màn hình của zvBack, khi thân máy đã có trong defs. */
export const zvScreen = (x, y, s, screen, pitch = 8) => onPlane(P.ZV_SCREEN, 300, 202, `<svg width="300" height="202">${screen}</svg>`, { x, y, s, yaw: 0, pitch, contrast: 0.6 });
/** Người cầm tờ giấy trắng che ngang ngực, giấy ở giữa (x, y). */
export const paperGirl = (x, y, s = 1, o = {}) => draw(M.person(o), { x, y: y + 144 * s, s: 1.6 * s, pitch: 6, contrast: 0.45 }) + draw([box("#ffffff", [-118, 118], [-48, 60], [0, 3]), ...[-1, 1].map((d) => box(K.skin, [d * 118 - 13, d * 118 + 13], [-26, 6], [2, 14]))], { x, y, s: 1.12 * s, pitch: 0, contrast: 0.4 });

/** Lều trại, mở cửa về phía trước. */
export const tent = (c = C.mustard) => [extrude(c, [[-84, 0], [84, 0], [0, 104]], -60, 50, 1), extrude("#4a3524", [[-36, 0], [36, 0], [0, 78]], 49, 52, 0.5)];
export const stars = (w, h, n, seed = 5) => { let a = seed; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; return Array.from({ length: n }, () => `<circle cx="${(r() * w).toFixed(0)}" cy="${(r() * h).toFixed(0)}" r="${(2.4 + r() * 2.6).toFixed(1)}" fill="#fdf3d0"/>`).join(""); };
/** Cắm trại đêm 550×440, vẽ ở mức sáng dễ nhìn; làm tối bằng P.tint. */
export const camp = () => `<rect width="550" height="440" fill="#5a6f9e"/>${stars(550, 210, 34, 12345)}${draw([...move(M.peak(330, 230, "#71809c", 4, false), -170, 0, 0), ...move(M.peak(380, 280, "#66759a", 9, false), 180, 0, -60)], { x: 275, y: 306, s: 0.86, pitch: 4, contrast: 0.3 })}${draw([P.lawn("#7f9f78", 520, -240, 620), ...move(M.pine(190), -206, 0, -120), ...move(M.pine(150), -140, 0, -160), ...move(M.pine(200), 214, 0, -130), ...move(tent(), 74, 0, -40)], { x: 275, y: 336, s: 1, pitch: 11, contrast: 0.5 })}${draw(M.person({ pose: "wave" }), { x: 158, y: 412, s: 0.98, yaw: 12, pitch: 9, contrast: 0.5 })}`;
/** Hải đăng đêm 550×500. */
export const lighthouse = () => `<rect width="550" height="500" fill="#3f5384"/>${stars(550, 300, 46, 98765)}<rect y="350" width="550" height="150" fill="#2f4d6e"/><path d="M250 380L300 330L372 312L470 318L550 344V500H250Z" fill="#5b6170"/><path d="M250 380L300 330L340 372L330 500H250Z" fill="#6d7485"/>${draw([loft("#e8e2d6", [ring(0, 34, 9), ring(150, 22, 9)]), loft(C.brick, [ring(40, 32, 9), ring(78, 28.4, 9)]), loft(C.brick, [ring(112, 26.6, 9), ring(150, 23, 9)]), loft(K.ink, [ring(150, 32, 9), ring(156, 32, 9)]), loft("#ffe08a", [ring(156, 17, 8), ring(184, 17, 8)]), ...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2 + 0.6; return limb(K.ink, [Math.cos(a) * 18, 156, Math.sin(a) * 18], [Math.cos(a) * 18, 186, Math.sin(a) * 18], 1.5, 1.5, 4); }), loft(C.brick, [ring(184, 24, 9), ring(206, 3, 9)])], { x: 408, y: 322, s: 1, pitch: 6, contrast: 0.55 })}<path d="M390 146L-20 84V186ZM426 146L560 122V172Z" fill="#ffe9a8" opacity="0.32"/>${draw(P.house(70, 46, "#cdbf9c", C.brick), { x: 492, y: 334, s: 0.8, pitch: 6, contrast: 0.5 })}`;

/** Phố đêm có biển neon. Trả { nen, bien, nguoi } để chỉnh sáng riêng; khung 1140×560, biển ở khoảng (424..716, 92..288). */
export const neon = () => {
  const q = { pitch: 9, contrast: 0.5 };
  const nen = `<rect width="1140" height="560" fill="#7f8fc0"/>` + draw([box("#a9a4b4", [-900, 900], [-12, 0], [-140, 1500]), ...[["#c9b48a", 190, C.brick], [C.cream, 250, "#5f5a66"], ["#c49a92", 206, C.brick], ["#d8cdb8", 300, "#5f5a66"], ["#aebba6", 214, C.brick], ["#c9b48a", 260, "#5f5a66"], [C.cream, 196, C.brick]].flatMap(([c, h, r], i) => move(P.house(i === 3 ? 230 : 150, h, c, r), [-560, -400, -238, 0, 238, 400, 560][i], 0, -200)), ...move(P.lamppost(250), 300, 0, -60), ...move(rot(P.scooter(C.teal), "y", 24), -330, 0, 30), ...move(P.pot(80), 168, 0, -90)], { ...q, x: 570, y: 430, s: 1 });
  const bien = `<rect x="424" y="92" width="292" height="196" fill="#1b1d2b"/><rect x="436" y="104" width="268" height="172" fill="none" stroke="#59c7d6" stroke-width="7"/><path d="M462 198H574Q568 246 538 252H498Q468 246 462 198Z" fill="none" stroke="#ff7a3c" stroke-width="10"/><path d="M490 180q-12 -16 0 -30t0 -26M518 180q-12 -16 0 -30t0 -26M546 180q-12 -16 0 -30t0 -26" fill="none" stroke="#ffd9a0" stroke-width="7"/><text x="638" y="214" font-size="50" font-weight="700" text-anchor="middle" fill="#ffd9a0">PHỞ</text>`;
  const nguoi = draw(M.person({ style: "pony" }), { ...q, x: 640, y: 520, s: 1.12, yaw: 200 });
  return { nen, bien, nguoi };
};

/** Bàn cà phê cận cảnh 370×500, không người: tách, bánh, khăn trắng, mèo. */
export const cafeTable = () => `<rect width="370" height="500" fill="#ebe5dc"/><rect y="236" width="370" height="16" fill="#cfc6b8"/><rect y="252" width="370" height="250" fill="#dbd3c7"/>${draw(P.pendant(62, 210), { x: 186, y: 112, s: 1, pitch: -8, contrast: 0.45 })}${draw(P.cat({ c: "#d8d2c8" }), { x: 268, y: 326, s: 1.35, pitch: 8, contrast: 0.45 })}${draw([box(K.wood, [-260, 260], [-14, 0], [-90, 110]), box("#74513a", [-250, 250], [-160, -14], [-80, 100])], { x: 185, y: 366, s: 1, pitch: 26, contrast: 0.45 })}${draw(P.cup(), { x: 100, y: 392, s: 1.75, pitch: 28, contrast: 0.45 })}${draw([loft("#ffffff", [ring(0, 34, 11), ring(5, 52, 11)]), ...[-1, 0, 1].map((i) => P.blob(i ? "#c98a45" : "#d99a50", i ? 15 : 20, i * 20, 16, i ? 6 : 0))], { x: 262, y: 404, s: 1.25, pitch: 28, contrast: 0.45 })}`;
