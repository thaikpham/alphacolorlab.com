// Ba cách phối màu trên bánh xe sáu màu, kèm đèn lồng đúng những màu đó. Múi nhô lên là màu được chọn.
import { svg, T, B, K, draw, loft, limb, move } from "../kit.mjs";
import * as P from "../props.mjs";

const HUE = ["#c8402f", "#e0782a", "#e9b93a", "#5f9a55", "#3f6fa8", "#7d5a94"]; // đỏ, cam, vàng, xanh lá, xanh dương, tím
const pale = (c) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.38 + 255 * 0.62).toString(16).padStart(2, "0")).join("")}`;
export default function () {
  const xs = [210, 600, 990], R = 128;
  const wheel = (x, on) => draw(HUE.flatMap((c, i) => { const up = on.includes(i), a0 = ((i - 2) * Math.PI) / 3 + 0.02, H = up ? 46 : 14, ring = (y) => [[0, y, 0], ...[0, 1, 2, 3].map((k) => [Math.cos(a0 + (k * (Math.PI / 3 - 0.04)) / 3) * R, y, Math.sin(a0 + (k * (Math.PI / 3 - 0.04)) / 3) * R])]; return [loft(up ? c : pale(c), [ring(0), ring(H)])]; }), { x, y: 470, s: 1.18, pitch: 48, contrast: 0.42 });
  const lamps = (x, on) => { const n = on.length, gap = n === 3 ? 112 : 136; return `<path d="M${x - 180} 34L${x - 90} 52L${x} 58L${x + 90} 52L${x + 180} 34" fill="none" stroke="#6d4c35" stroke-width="5"/>` + on.map((i, k) => { const dx = (k - (n - 1) / 2) * gap; return draw([...P.lantern(HUE[i], 30), limb(K.wood, [0, 30, 0], [0, 54, 0], 1.2, 1.2, 4)], { x: x + dx, y: 134 + (dx === 0 ? 6 : 0), s: 1.45, pitch: 8, contrast: 0.45 }); }).join(""); };
  const col = (i, on, a, b) => lamps(xs[i], on) + wheel(xs[i], on) + B(a, xs[i], 668, { s: 54 }) + T(b, xs[i], 732);
  return svg("Ba bánh xe màu sáu múi, phía trên treo đèn lồng cùng màu. Tương đồng: đỏ, cam, vàng nằm cạnh nhau. Bổ túc: cam và xanh dương đối diện nhau. Bộ ba: đỏ, vàng, xanh dương cách đều nhau.",
    col(0, [0, 1, 2], "Tương đồng", "Cạnh nhau, êm") + col(1, [1, 4], "Bổ túc", "Đối diện, mạnh") + col(2, [0, 2, 4], "Bộ ba", "Đều, sống động"));
}
