import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeProgress, encodeProgress, mergeProgress, type Progress } from "../lib/progress.ts";
import { course } from "../lib/blog.ts";

const a: Progress = { learned: ["/blog/bai-a", "/blog/kien-thuc/iso"], quiz: { passed: ["/blog/bai-a"], review: { "bai-a#x1": { stage: 1, due: 100 } } }, checks: ["bai-a#z9"] };

test("link tiến độ: mã hóa rồi đọc lại ra đúng dữ liệu", async () => {
  const code = await encodeProgress(a);
  assert.match(code, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decodeProgress(code), a);
});

test("học hết giáo trình thì link vẫn dưới 4.000 ký tự", async () => {
  const all = course().flatMap((c) => [...c.lessons, ...c.more, ...c.terms].map((l) => l.href));
  const code = await encodeProgress({ learned: all, quiz: { passed: all, review: {} }, checks: [] });
  assert.ok(code.length < 4000, String(code.length));
});

test("link hỏng, rỗng hoặc bị sửa: bỏ phần sai, không ném lỗi", async () => {
  for (const bad of ["", "abc", "%%%", "x".repeat(40_000)]) assert.equal(await decodeProgress(bad), null);
  assert.equal(await decodeProgress(await encodeProgress({ learned: ["https://xau.vn", "/wiki/x"], quiz: { passed: [], review: {} }, checks: ["<b>"] })), null);
  // Nén rất nhỏ nhưng bung ra quá lớn
  assert.equal(await decodeProgress(await encodeProgress({ ...a, checks: Array(60_000).fill("bai-a#z9") })), null);
});

test("gộp: lấy cả hai máy, câu ôn theo lịch tới sớm hơn, không mất gì của máy nhận", () => {
  const b: Progress = { learned: ["/blog/bai-b", "/blog/bai-a"], quiz: { passed: ["/blog/bai-b"], review: { "bai-a#x1": { stage: 0, due: 90 }, "bai-b#y1": { stage: 0, due: 95 } } }, checks: ["bai-b#k1"] };
  const m = mergeProgress(a, b);
  assert.deepEqual(m.learned, ["/blog/bai-a", "/blog/kien-thuc/iso", "/blog/bai-b"]);
  assert.deepEqual(m.quiz.passed, ["/blog/bai-a", "/blog/bai-b"]);
  assert.deepEqual(m.quiz.review, { "bai-a#x1": { stage: 0, due: 90 }, "bai-b#y1": { stage: 0, due: 95 } });
  assert.deepEqual(m.checks, ["bai-a#z9", "bai-b#k1"]);
});
