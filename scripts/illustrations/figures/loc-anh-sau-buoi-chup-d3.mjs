// Vòng một bỏ khung nhắm mắt, hụt nét, rung tay; vòng hai so hai khung còn lại và giữ khung tốt nhất.
import { svg, T, B, K, INK, M, draw, frame, blurDef, move } from "../kit.mjs";
import * as P from "../props.mjs";

export default function () {
  const w = 214, h = 236, xs = [0, 1, 2, 3, 4].map((i) => 31 + i * 231), { C } = P, q = { pitch: 6, contrast: 0.5 };
  const bg = `<g id="nen"><rect x="-40" y="-40" width="480" height="420" fill="${C.air}"/><rect x="-40" y="168" width="480" height="240" fill="#a9cb87"/>${draw([...move(P.tree(190), -110, 0, 0), ...move(P.tree(160), 96, 0, -30)], { ...q, x: 107, y: 196, s: 1 })}</g>`;
  const girl = (o, x = 107, y = 322, s = 1.5) => draw(M.person({ style: "pony", ...o }), { ...q, x, y, s, yaw: -6 });
  const A = `<g id="a">${girl({ pose: "stand", look: 34 })}</g>`, E = `<g id="e">${girl({ pose: "wave" })}</g>`, n = `<use href="#nen"/>`;
  const cross = `<path d="M150 22L196 68M196 22L150 68" stroke="#ffffff" stroke-width="20"/><path d="M150 22L196 68M196 22L150 68" stroke="${INK}" stroke-width="11"/>`;
  const shots = [[n + girl({ pose: "wave", eyes: "closed" }) + cross, "Nhắm mắt"], [n + `<use href="#a"/>`, ""], [n + `<g filter="url(#hut)"><use href="#e"/></g>` + cross, "Hụt nét"], [`<g filter="url(#rung)">${n}<use href="#e"/></g>` + cross, "Rung tay"], [n + `<use href="#e"/>`, ""]];
  const W = 340, H = 300, big = (x, id, on) => frame(x, 474, W, H, `<g transform="translate(0 -20) scale(${(W / w).toFixed(3)})">${n}<use href="#${id}"/></g>`) + (on ? `<rect x="${x}" y="474" width="${W}" height="${H}" fill="none" stroke="${K.orange}" stroke-width="14"/>` + P.star(x + W - 46, 522, 32) : `<rect x="${x}" y="474" width="${W}" height="${H}" fill="#ffffff" opacity="0.45"/>`);
  return svg("Vòng một có năm khung chụp cùng một cô gái, ba khung bị gạch vì nhắm mắt, hụt nét và rung tay. Vòng hai so hai khung còn lại, khung cô gái nhìn thẳng và vẫy tay được giữ, có viền cam và ngôi sao.",
    B("Vòng một: bỏ khung hỏng", 31, 72, { s: 52, a: "start" }) + shots.map(([b, t], i) => frame(xs[i], 104, w, h, b) + (t ? T(t, xs[i] + w / 2, 394, { s: 44 }) : "")).join("") +
    B("Vòng hai:", 31, 570, { s: 52, a: "start" }) + B("giữ khung", 31, 636, { s: 52, a: "start" }) + B("tốt nhất", 31, 702, { s: 52, a: "start", f: K.orange }) + big(447, "a") + big(815, "e", 1), { defs: bg + A + E + blurDef("hut", 5) + `<filter id="rung" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="11 0.6"/></filter>` });
}
