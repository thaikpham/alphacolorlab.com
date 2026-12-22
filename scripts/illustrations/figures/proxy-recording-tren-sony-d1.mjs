// Một lần quay chú chó chạy ra hai file: file gốc lớn xem trên máy, file proxy nhỏ gửi điện thoại.
import { svg, T, B, K, INK, frame, arrow } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const clip = (x, y, w) => { const h = w * 0.5625, n = Math.round(w / 34), hole = (yy) => Array.from({ length: n }, (_, i) => `<rect x="${(x + (i + 0.25) * (w / n)).toFixed(1)}" y="${yy}" width="${(w / n / 2).toFixed(1)}" height="12" fill="#ffffff"/>`).join(""); return `<rect x="${x}" y="${y - 24}" width="${w}" height="${h + 48}" fill="${K.dark}"/>${hole(y - 18)}${hole(y + h + 6)}<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 480 270"><use href="#cho"/></svg>`; };
  const phone = `<rect x="920" y="470" width="150" height="270" rx="18" fill="${K.dark}"/><rect x="931" y="494" width="128" height="222" fill="#e9edf1"/><rect x="941" y="510" width="96" height="26" fill="#c9d2da"/><svg x="941" y="548" width="108" height="61" viewBox="0 0 480 270"><use href="#cho"/></svg><rect x="963" y="626" width="86" height="26" fill="${K.orange}"/>`;
  return svg("Bên trái máy ZV-E10 quay chú chó chạy. Từ đó ra hai cuộn phim: cuộn lớn là file gốc, xem lại trên máy; cuộn nhỏ là file proxy, gửi sang điện thoại.",
    `<g transform="translate(16 230)">${S.zvBack(204, 190, 3.3, `<svg width="300" height="202" viewBox="60 0 401 270"><use href="#cho"/></svg>`, 7)}</g>` + arrow([[424, 320], [500, 236]], INK, 24) + arrow([[424, 470], [500, 560]], K.orange, 24) +
    clip(530, 74, 410) + B("File gốc", 966, 170, { s: 50, a: "start" }) + T("Xem lại", 966, 232, { s: 44, a: "start" }) + T("trên máy", 966, 286, { s: 44, a: "start" }) +
    clip(530, 500, 230) + B("File proxy", 530, 772, { s: 50, f: K.orange, a: "start" }) + arrow([[784, 564], [890, 564]], K.orange, 24) + `<g transform="translate(0 -42)">${phone}</g>` + T("Gửi điện thoại, web", 1165, 772, { s: 42, a: "end" }), { defs: `<g id="cho">${S.dogRun()}</g>` });
}
