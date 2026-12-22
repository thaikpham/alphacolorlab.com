// Quy đổi tiêu cự trên APS-C: 50 mm × 1,5 = 75 mm, nên tốc độ tối thiểu khoảng 1/80 s. Khung cam là phần cảm biến APS-C lấy.
import { svg, T, B, K, landDef, whoDef, arrow, frame } from "../kit.mjs";

export default function () {
  const w = 500, h = 333, y = 60, k = 1.5, cw = w / k, ch = h / k, cx = (w - cw) / 2, cy = 58;
  const scene = `<g transform="scale(${w / 700}) translate(80 -20)"><use href="#land"/><g transform="translate(108 176) scale(0.6)"><use href="#who"/></g></g>`;
  const hole = `<path d="M0 0H${w}V${h}H0ZM${cx} ${cy}V${cy + ch}H${cx + cw}V${cy}Z" fill="#1d1e22" fill-opacity="0.55" fill-rule="evenodd"/><rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" fill="none" stroke="${K.orange}" stroke-width="7"/>`;
  return svg("Ống 50 mm trên máy APS-C: cảm biến lấy phần giữa khung hình. Nhân 50 mm với 1,5 được 75 mm, nên tốc độ tối thiểu khoảng 1/80 s.", `
${frame(40, y, w, h, scene + hole)}
${frame(660, y, w, h, `<g transform="scale(${k}) translate(${-cx} ${-cy})">${scene}</g>`)}
${arrow([[560, 250], [640, 250]], K.orange)}${T("× 1,5", 600, 216, { s: 44, w: 700, f: K.orange })}
${B("Ống 50 mm", 290, 470, { s: 50 })}${B("Tương đương 75 mm", 910, 470, { s: 50 })}
${T("Tốc độ tối thiểu", 600, 604, { s: 50 })}${B("1/80 s", 600, 726, { s: 120 })}`, { defs: landDef() + whoDef() });
}
