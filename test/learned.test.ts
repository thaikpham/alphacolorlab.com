import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_LEARNED, parseLearned, toggleLearned } from "../lib/learned.ts";
import { learningPaths, pathSteps } from "../lib/blog.ts";

test("parseLearned: JSON hỏng, không phải mảng hoặc null thì rỗng; bỏ phần tử lạ và trùng", () => {
  for (const raw of [null, "{hỏng", '{"a":1}']) assert.deepEqual(parseLearned(raw), []);
  const raw = JSON.stringify(["/blog/a-1", 5, null, "/wiki/x", "https://x.vn/blog/a", "/blog/a-1", "/blog/kien-thuc/iso", "/blog/a/b/c"]);
  assert.deepEqual(parseLearned(raw), ["/blog/a-1", "/blog/kien-thuc/iso"]);
  assert.equal(parseLearned(JSON.stringify(Array.from({ length: MAX_LEARNED + 9 }, (_, i) => `/blog/b-${i}`))).length, MAX_LEARNED);
});

test("toggleLearned: thêm, bỏ, và không nhận đường dẫn lạ", () => {
  assert.deepEqual(toggleLearned(["/blog/a"], "/blog/b"), ["/blog/a", "/blog/b"]);
  assert.deepEqual(toggleLearned(["/blog/a", "/blog/b"], "/blog/a"), ["/blog/b"]);
  assert.deepEqual(toggleLearned([], "/wiki/x"), []);
});

test("mọi bước của mọi lộ trình đều lưu và đọc lại được", () => {
  for (const p of learningPaths()) {
    const hrefs = pathSteps(p).map((s) => s.href);
    assert.deepEqual(parseLearned(JSON.stringify(hrefs.reduce(toggleLearned, [] as string[]))), hrefs, p.slug);
  }
});
