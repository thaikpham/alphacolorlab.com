// Thác nước: phơi hai phút, máy phơi khung tối hai phút để trừ nhiễu, rồi mới chụp tiếp.
import { svg, T, B, K, INK, frame } from "../kit.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 370, h = 500, xs = [25, 415, 805];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const nhieu = Array.from({ length: 70 }, (_, i) => `<rect x="${(rnd() * w).toFixed(0)}" y="${(rnd() * h).toFixed(0)}" width="8" height="8" fill="${["#ff6b5e", "#7fd0ff", "#ffffff", "#8df07a"][i % 4]}"/>`).join("");
  const dong = (ph, c) => `<circle cx="306" cy="66" r="42" fill="#ffffff"/>${ph === 2 ? `<path d="M306 66V24A42 42 0 0 1 306 108Z" fill="${c}"/>` : `<circle cx="306" cy="66" r="42" fill="${c}"/>`}<circle cx="306" cy="66" r="42" fill="none" stroke="${K.dark}" stroke-width="8"/>`;
  const col = (i, body, a, b, c = INK) => frame(xs[i], 40, w, h, body) + B(a, xs[i] + w / 2, 628, { s: 54, f: c }) + T(b, xs[i] + w / 2, 694);
  return svg("Ba khung: ảnh thác nước phơi hai phút còn lấm tấm nhiễu, khung tối chỉ có các chấm nhiễu máy phơi thêm hai phút, và ảnh thác sạch nhiễu, khung tiếp theo chụp được sau bốn phút.",
    col(0, `<use href="#thac"/><use href="#nhieu"/>${dong(2, K.orange)}`, "Phơi", "2 phút") + col(1, `<rect width="${w}" height="${h}" fill="#17181c"/><use href="#nhieu"/>${dong(4, K.orange)}`, "Trừ nhiễu", "Thêm 2 phút", K.orange) + col(2, `<use href="#thac"/>`, "Khung tiếp", "Sau 4 phút"), { defs: `<g id="thac">${S.waterfall()}</g><g id="nhieu">${nhieu}</g>` });
}
