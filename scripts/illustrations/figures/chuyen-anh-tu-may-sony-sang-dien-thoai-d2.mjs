// Ba lựa chọn quyết định file gửi đi: kích thước, định dạng, bản video.
import { svg, T, B, K, picDef, pic, file } from "../kit.mjs";

export default function () {
  const xs = [210, 600, 990];
  const tile = (x, y, k) => `<g transform="translate(${x} ${y}) scale(0.56)">${file(k)}</g>`;
  const play = (x, y, r) => `<path d="M${x - r * 0.7} ${y - r}L${x + r} ${y}L${x - r * 0.7} ${y + r}Z" fill="#ffffff"/>`;
  const col = (i, name, a, b) => B(name, xs[i], 440, { s: 54 }) + T(a, xs[i], 516) + (b ? T(b, xs[i], 574) : "");
  return svg("Ba lựa chọn khi gửi ảnh: kích thước Original hoặc 2M; định dạng JPEG, RAW hoặc cả hai; video Proxy, Original hoặc cả hai. A6400 chọn cỡ ảnh trong PlayMemories Mobile.", `
${pic(56, 150, 210, "")}${pic(286, 230, 90)}
${tile(424, 144, "JPEG")}${tile(608, 144, "RAW")}
${pic(840, 110, 300)}${play(990, 210, 42)}
${col(0, "Kích thước", "Original", "hoặc 2M")}${col(1, "Định dạng", "JPEG, RAW", "hoặc cả hai")}${col(2, "Video", "Proxy, Original", "hoặc cả hai")}
${T("A6400 chọn cỡ ảnh trong PlayMemories Mobile", 600, 724, { s: 44, w: 600, f: "#24262b" })}`, { defs: picDef() });
}
