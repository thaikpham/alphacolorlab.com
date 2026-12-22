// Cửa sổ gỗ làm khung: khép khẩu F8 thì cửa và người đều nét, mở hết khẩu thì cửa tan thành mảng màu.
import { svg, T, B, K, INK, M, draw, move, box, frame, blurDef } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 480, xs = [35, 615], { C } = P, q = { pitch: 10, contrast: 0.5 };
  const yard = `<rect width="${w}" height="${h}" fill="#e6c77f"/>` + draw([box(C.path, [-420, 420], [-12, 0], [-130, 520]), box(C.teal, [-128, -56], [70, 180], [-136, -130]), box(C.teal, [62, 134], [70, 180], [-136, -130]), box("#d8b566", [-420, 420], [0, 22], [-136, -128]), ...move(P.pot(84), 116, 0, -92)], { ...q, x: 275, y: 334, s: 1 }) + draw(P.lantern(C.brick, 26), { ...q, x: 196, y: 128 }) + draw(M.person({ pose: "wave", style: "pony" }), { ...q, x: 270, y: 428, s: 1.42, yaw: -10 });
  // Khung cửa: hai cánh gỗ mở, thanh trên, bệ cửa, chậu cây
  const slats = (x0, x1) => [box("#7a5238", [x0, x1], [-60, 560], [0, 10]), ...Array.from({ length: 9 }, (_, i) => box("#96694a", [x0 + 12, x1 - 12], [10 + i * 54, 44 + i * 54], [10, 16]))];
  const win = draw([...slats(-300, -168), ...slats(168, 300), box("#5f3f2b", [-168, -150], [-60, 560], [0, 24]), box("#5f3f2b", [150, 168], [-60, 560], [0, 24]), box("#5f3f2b", [-300, 300], [424, 560], [0, 26]), box("#6d4a33", [-300, 300], [-60, 40], [0, 44]), ...move(P.pot(104), -92, 40, 26)], { x: 275, y: 474, s: 1, pitch: 5, contrast: 0.5 });
  const iris = (x, y, r) => `<circle cx="${x}" cy="${y}" r="52" fill="${INK}"/><polygon points="${Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ")}" fill="#ffffff"/>`;
  const side = (x, r, on, a, b) => frame(x, 40, w, h, `<use href="#yard"/>${on ? '<g filter="url(#b)"><use href="#win"/></g>' : '<use href="#win"/>'}`) + iris(x + 58, 648, r) + B(a, x + 136, 636, { a: "start" }) + T(b, x + 136, 696, { a: "start" });
  return svg("Nhìn qua cửa sổ gỗ ra sân có cô gái vẫy tay. Bên trái khép khẩu F8, cửa gỗ và cô gái đều nét. Bên phải mở hết khẩu, cửa gỗ mờ thành mảng nâu, cô gái vẫn nét.",
    side(xs[0], 13, false, "Khung rõ", "Khép khẩu F8") + side(xs[1], 43, true, "Khung mờ", "Mở hết khẩu"), { defs: `<g id="yard">${yard}</g><g id="win">${win}</g>` + blurDef("b", 13) });
}
