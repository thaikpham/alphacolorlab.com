import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_CHECKS, checkId, parseChecks, toggleCheck } from "../lib/checks.ts";
import { allBlocks, list } from "../lib/blog.ts";

test("parseChecks: JSON hỏng, không phải mảng hoặc null thì rỗng; bỏ phần tử lạ và trùng", () => {
  for (const raw of [null, "{hỏng", '{"a":1}']) assert.deepEqual(parseChecks(raw), []);
  assert.deepEqual(parseChecks(JSON.stringify(["a-1#x9", 5, null, "a-1", "a#<b>", "a-1#x9"])), ["a-1#x9"]);
  assert.equal(parseChecks(JSON.stringify(Array.from({ length: MAX_CHECKS + 9 }, (_, i) => `a#${i}`))).length, MAX_CHECKS);
});

test("toggleCheck: thêm, bỏ, và không nhận dấu lạ", () => {
  assert.deepEqual(toggleCheck(["a#1"], "a#2"), ["a#1", "a#2"]);
  assert.deepEqual(toggleCheck(["a#1", "a#2"], "a#1"), ["a#2"]);
  assert.deepEqual(toggleCheck([], "a b#1"), []);
});

test("mọi câu của mọi danh sách kiểm có mã riêng, lưu và đọc lại được", () => {
  const marks = list().flatMap((a) => allBlocks(a).flatMap((b) => (b.t === "checklist" ? b.items.map((text) => checkId(a.id, text)) : [])));
  assert.ok(marks.length > 0 && marks.length <= MAX_CHECKS, `${marks.length} câu, tối đa ${MAX_CHECKS}`);
  assert.equal(new Set(marks).size, marks.length, "hai câu trùng mã");
  assert.deepEqual(parseChecks(JSON.stringify(marks)), marks);
});
