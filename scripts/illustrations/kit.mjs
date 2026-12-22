// Bộ vẽ hình minh họa bài viết, kiểu low poly chibi. Mỗi hình là một file trong figures/, xuất hàm trả về chuỗi SVG.
// Chạy: npm run illustrations [tên...]
//   poly.mjs    dựng khối 3D ít mặt, tô phẳng theo hướng sáng, xuất đa giác
//   models.mjs  người, chim, cây, núi, máy A7 và A7C, điện thoại, laptop, thẻ nhớ
//   props.mjs   chó, mèo, nhà, cây, hoa, ngón tay, máy ZV-E10, khung lấy nét
//   kit.mjs     khung SVG, chữ, mũi tên, phong cảnh và tấm ảnh mẫu
// Canvas 1200×800. Chữ từ MIN_TEXT trở lên: khoảng 12,5px trên điện thoại 390px.
import { draw, plane, move } from "./poly.mjs";
import * as M from "./models.mjs";
export * from "./poly.mjs";
export { M };
export const K = M.K;

export const W = 1200, H = 800, MIN_TEXT = 42;
export const INK = "#24262b", INK2 = "#5d6068";
const FONT = "'Noto Sans','Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Gốc SVG. Viền mảnh cùng màu trên từng mặt (.p path) che khe hở giữa hai mặt ở mọi cỡ hiển thị.  css chỉ dùng khi chuyển động là nội dung bài; tự thêm nhánh giảm chuyển động. */
export const svg = (title, body, { css = "", defs = "" } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${FONT}" data-kit="colorlab-illustration">
<title>${esc(title)}</title><style>.p path{stroke-width:1px;stroke-linejoin:round;vector-effect:non-scaling-stroke}${css ? `${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}` : ""}</style>${defs ? `<defs>${defs}</defs>` : ""}
<rect width="${W}" height="${H}" fill="#ffffff"/>
${body}
</svg>
`;

export function T(t, x, y, { s = 46, w = 400, f = INK2, a = "middle", cls = "" } = {}) {
  if (s < MIN_TEXT) throw new Error(`Chữ "${t}" cỡ ${s} < ${MIN_TEXT}`);
  return `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}"${cls ? ` class="${cls}"` : ""}>${esc(t)}</text>`;
}
/** Chữ chính, đậm. */
export const B = (t, x, y, o = {}) => T(t, x, y, { s: 56, w: 700, f: INK, ...o });

/** Mũi tên gấp khúc, nét vuông cho hợp khối. pts: các điểm [x,y]. */
export function arrow(pts, c = INK, h = 20) {
  const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], a = Math.atan2(y - py, x - px), q = (d) => `${(x + Math.cos(a + d) * h * 1.25).toFixed(1)} ${(y + Math.sin(a + d) * h * 1.25).toFixed(1)}`;
  return `<path d="M${pts.map((p) => p.join(" ")).join("L")}M${q(2.4)}L${x} ${y}L${q(-2.4)}" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="miter"/>`;
}

/* ---------- Phong cảnh và nhân vật, hệ 540×510 ---------- */
const hill = (x, z) => Math.sin(x / 150 + 1) * 26 + (z < -260 ? 26 : 0) - (z + 300) * 0.05;
const land = () => [
  ...move(M.peak(250, 300, K.rock, 4), -170, 10, -560), ...move(M.peak(300, 380, K.rock, 9), 190, 10, -660),
  M.ground(K.sage, [-620, 620, 11], [-470, 420, 7], hill),
  ...[[-225, -150, 150], [-160, -300, 120], [190, -170, 170], [262, -90, 140], [118, -330, 110], [-290, -60, 130]].flatMap(([x, z, h]) => move(M.pine(h), x, hill(x, z), z)),
];
/** defs "land": núi, đồi, thông; phủ dư quanh khung 540×510 để nhòe không hở mép. */
export const landDef = () => `<g id="land"><rect x="-80" y="-80" width="700" height="680" fill="${K.sky}"/><rect x="-80" y="440" width="700" height="160" fill="#abc98b"/>${draw(land(), { x: 270, y: 400, s: 0.92, pitch: 13 })}</g>`;
/** defs "who": nhân vật chibi giơ tay, thấy từ hông trở lên. */
export const whoDef = (o = {}) => `<g id="who">${draw(M.person({ pose: "wave", ...o }), { x: 258, y: 660, s: 2.95, yaw: -14, pitch: 7, contrast: 0.5 })}</g>`;
export const blurDef = (id, sd) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
/** Khung ảnh chữ nhật: cắt nội dung trong w×h tại x,y. */
export const frame = (x, y, w, h, content) => { const id = `f${x}-${y}`; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${x} ${y})">${content}</g></g>`; };

/* ---------- Tấm ảnh mẫu 3:2 dùng lại nhiều nơi ---------- */
/** defs "pic" (540×360, gốc 0,0) kèm bộ lọc "raw" (nhạt màu, phẳng). */
export const picDef = () => `${landDef()}${whoDef()}<clipPath id="picC"><rect width="540" height="360"/></clipPath><g id="pic" clip-path="url(#picC)"><g transform="translate(0 -46)"><use href="#land"/><use href="#who"/></g></g>
<filter id="raw" x="0" y="0" width="100%" height="100%"><feColorMatrix type="saturate" values="0.22"/><feComponentTransfer><feFuncR type="linear" slope="0.6" intercept="0.2"/><feFuncG type="linear" slope="0.6" intercept="0.21"/><feFuncB type="linear" slope="0.6" intercept="0.22"/></feComponentTransfer></filter>`;
export const pic = (x, y, w, filter = "") => `<g transform="translate(${x} ${y}) scale(${(w / 540).toFixed(4)})"><g${filter ? ` filter="url(#${filter})"` : ""}><use href="#pic"/></g></g>`;
/** Đặt markup hệ mw×mh lên mặt phẳng { o, w, h } của vật (màn hình, tấm ảnh), cùng góc nhìn v với draw(). */
export const onPlane = (S, mw, mh, content, v) => `<g transform="${plane(S.o, [S.w / mw, 0, 0], [0, -S.h / mh, 0], v)}">${content}</g>`;
/** Máy ảnh nhìn từ lưng, screen là markup hệ 300×200. */
export const cameraBack = (model, v, screen, o) => { const S = M.SCREEN[model]; return draw(M.camera(model, o), v) + onPlane({ ...S, o: [S.o[0], S.o[1], S.o[2] + 0.1] }, 300, 200, screen, v); };
/** Tấm file: ảnh kèm dải tên định dạng. Hệ 300×296, gốc 0,0; chữ 80 để còn đọc được khi thu còn 0,56. */
export const file = (kind) => `<rect width="300" height="296" fill="${kind === "RAW" ? K.denim : K.orange}"/>${pic(0, 0, 300, kind === "RAW" ? "raw" : "")}${T(kind, 150, 277, { s: 80, w: 700, f: "#ffffff" })}`;
