import { test } from "node:test";
import assert from "node:assert/strict";
import { SIMS, SHARP, blurOf, develop, evOf, fieldOf, layerOf, miredShift, motionOf, over, shakeOf, soften, streak, whiteGains } from "../lib/sim.ts";
import { course } from "../lib/blog.ts";

test("mỗi mô phỏng gắn vào một bài có thật trong giáo trình", () => {
  const all = new Set(course().flatMap((c) => c.lessons.map((l) => l.href)));
  for (const href of Object.keys(SIMS)) assert.ok(all.has(href), href);
  assert.equal(new Set(Object.values(SIMS)).size, 4);
});

test("tam giác phơi sáng: đổi chéo cùng số stop thì độ sáng giữ nguyên", () => {
  assert.equal(evOf(1, 2, 2), 0); // f/4, 1/250, ISO 400
  assert.equal(evOf(0, 1, 2), 0); // mở khẩu 1 stop, tăng tốc 1 stop
  assert.equal(evOf(3, 4, 0), -2);
});

test("xóa phông: bốn yếu tố đều làm nền mờ hơn theo đúng chiều bài dạy", () => {
  const base = blurOf(35, 5.6, 2.5, 3);
  assert.ok(blurOf(35, 2.8, 2.5, 3) > base);
  assert.ok(blurOf(50, 5.6, 2.5, 3) > base);
  assert.ok(blurOf(35, 5.6, 1.5, 3) > base);
  assert.ok(blurOf(35, 5.6, 2.5, 10) > base);
  // 50mm f/5.6, người cách 2m, nền cách người 10m: vòng nhòe khoảng 0,19mm trên cảm biến
  assert.ok(Math.abs(blurOf(50, 5.6, 2, 10) * 15.6 - 0.19) < 0.005);
  assert.ok(Math.abs(fieldOf(50, 2) - 0.624) < 1e-9);
});

test("tốc độ: mốc 1 chia tiêu cự là ranh giới rung tay; người chạy cần 1/500", () => {
  assert.ok(shakeOf(1 / 125, 75) <= SHARP);
  assert.ok(shakeOf(1 / 30, 75) > SHARP);
  assert.ok(motionOf(1 / 500, 2) <= SHARP);
  assert.ok(motionOf(1 / 250, 2) > SHARP);
});

test("cân bằng trắng: đặt bằng nguồn sáng thì không đổi màu, đặt cao hơn thì ấm lên", () => {
  for (const g of whiteGains(3000, 3000)) assert.equal(g, 1);
  const [r, , b] = whiteGains(5500, 3000).map((v) => v);
  assert.ok(r < 1 && b > 1); // máy đặt thấp hơn nguồn sáng: lạnh đi
  const warm = whiteGains(3000, 5500);
  assert.ok(warm[0] > 1 && warm[2] < 1);
  assert.ok(miredShift(3000, 5500) > 0 && miredShift(5500, 3000) < 0);
});

const dot = () => {
  const px = new Uint8ClampedArray(21 * 21 * 4);
  px.set([200, 100, 50, 255], (10 * 21 + 10) * 4);
  return layerOf(px, 21, 21);
};
const sum = (px: Float32Array, c: number) => { let s = 0; for (let i = c; i < px.length; i += 4) s += px[i]; return s; };

test("làm mờ và kéo vệt giữ nguyên tổng sáng, không đổi lớp gốc", () => {
  const src = dot();
  const keep = src.px.slice();
  const soft = soften(src, 3);
  const line = streak(src, 8, 0);
  assert.deepEqual(src.px, keep);
  for (const out of [soft, line]) for (const c of [0, 3]) assert.ok(Math.abs(sum(out.px, c) - sum(keep, c)) < 0.01);
  assert.equal(line.px[(9 * 21 + 10) * 4 + 3], 0); // vệt ngang không lan sang hàng khác
  assert.equal(soften(src, 0.5), src);
});

test("ghép lớp và tráng ảnh: lớp đặc che lớp dưới, gain 1 giữ màu, gain lớn cháy ở 255", () => {
  const one = (r: number, g: number, b: number, a: number) => layerOf(new Uint8ClampedArray([r, g, b, a]), 1, 1);
  const out = new Uint8ClampedArray(4);
  develop(over(one(10, 20, 30, 255), one(200, 100, 50, 255)), out);
  assert.deepEqual([...out], [200, 100, 50, 255]);
  develop(over(one(10, 20, 30, 255), one(200, 100, 50, 0)), out);
  assert.deepEqual([...out], [10, 20, 30, 255]);
  develop(one(200, 100, 50, 255), out, { gains: [8, 8, 8] });
  assert.equal(out[0], 255);
  assert.ok(out[2] > 50 && out[2] < 255);
});
