// Silhouette đúng: trời có màu, người đen. Sai: phơi theo người nên trời cháy trắng, người xám.
import { svg, T, B, K, INK, M, draw, move, frame } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 550, h = 500, xs = [35, 615], q = { pitch: 7, contrast: 0.5 };
  const defs = `<g id="sky">${P.sunset(w, h, 360, [388, 286, 78])}</g><g id="ng"><path d="M-10 430L170 418L330 424L560 410V${h + 10}H-10Z" fill="#7d6a58"/>${draw(P.palm(300), { ...q, x: 60, y: 436, s: 1.15 })}${draw([...M.person(), ...P.nonla(), ...P.ganh()], { ...q, x: 286, y: 442, s: 1.36 })}</g>` +
    `<filter id="den" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix values="0.09 0 0 0 0.05 0 0.09 0 0 0.045 0 0 0.09 0 0.07 0 0 0 1 0"/></filter><filter id="xam" color-interpolation-filters="sRGB" x="-5%" y="-5%" width="110%" height="110%"><feColorMatrix type="saturate" values="0.28"/><feComponentTransfer><feFuncR type="linear" slope="0.62" intercept="0.17"/><feFuncG type="linear" slope="0.62" intercept="0.16"/><feFuncB type="linear" slope="0.62" intercept="0.16"/></feComponentTransfer></filter><filter id="chay" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope="1.5" intercept="0.42"/>`).join("")}</feComponentTransfer></filter>`;
  return svg("Hai tấm ảnh người gánh hàng lúc hoàng hôn. Bên trái đúng: trời cam còn màu, người và cây dừa đen rõ viền. Bên phải sai: trời cháy trắng, người xám lộ chi tiết.",
    frame(xs[0], 40, w, h, `<use href="#sky"/><g filter="url(#den)"><use href="#ng"/></g>`) + frame(xs[1], 40, w, h, `<g filter="url(#chay)"><use href="#sky"/></g><g filter="url(#xam)"><use href="#ng"/></g>`) + `<rect x="${xs[1] + 1.5}" y="41.5" width="${w - 3}" height="${h - 3}" fill="none" stroke="${INK}" stroke-width="3"/>` +
    B("Đúng", xs[0] + w / 2, 632, { f: K.orange }) + T("Trời có màu, người đen", xs[0] + w / 2, 700) + B("Sai", xs[1] + w / 2, 632) + T("Trời cháy, người xám", xs[1] + w / 2, 700), { defs });
}
