// Bốn mức tốc: xe luôn rõ, nền kéo vệt dài dần khi tốc chậm lại.
import { svg, B, K, INK, frame, draw } from "../kit.mjs";
import * as P from "../props.mjs";
import * as S from "../scenes.mjs";

export default function () {
  const w = 550, h = 270, xs = [35, 615], ys = [28, 412];
  const L = [["1/250 s", 5], ["1/125 s: bắt đầu", 14], ["1/60 s", 30], ["1/30 s", 62]];
  const mo = L.map(([, sd], i) => `<filter id="lia${i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd} 0" edgeMode="duplicate"/></filter>`).join("");
  return svg("Bốn tấm cùng một xe tay ga chạy ngang phố. Ở 1/250 giây nền còn thấy nhà và cây, ở 1/125 giây nền bắt đầu thành vệt, ở 1/60 và 1/30 giây vệt nền dài dần. Xe luôn rõ.",
    L.map(([t], i) => { const x = xs[i % 2], y = ys[i >> 1]; return frame(x, y, w, h, `<g filter="url(#lia${i})"><use href="#pho"/></g><use href="#xe"/>`) + B(t, x + w / 2, y + h + 62, { s: 52, f: i === 1 ? K.orange : INK }); }).join(""),
    { defs: `<g id="pho">${S.street()}</g><g id="xe">${draw(S.rider(P.C.teal), { x: 262, y: 252, s: 0.98, yaw: -12, pitch: 7, contrast: 0.5 })}</g>${mo}` });
}
