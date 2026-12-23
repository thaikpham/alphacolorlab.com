import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { wiki } from "../app/content.ts";
import { photoOf } from "../lib/advisor/questions.ts";
import photos from "../data/advisor-photos.json" with { type: "json" };

const dir = new URL("../public/advisor/", import.meta.url);
const PAIRS = ["blur", "noise", "bokeh", "reach", "wide", "shake", "color"];
/** Mỗi đáp án một ảnh (câu của người mới dùng chung ảnh với câu "pain"), cộng cặp ảnh trước và sau ở trang kết quả. */
const wanted = [...new Set([
  ...wiki.advisor.questions.flatMap((q) => q.options.map(([id]) => photoOf(q, id).replace(/^\/advisor\/|\.webp$/g, ""))),
  ...PAIRS.flatMap((p) => [`vs-${p}-a`, `vs-${p}-b`]),
])].sort();

test("advisor photos: every answer has one, none is left over", () => {
  assert.deepEqual(Object.keys(photos).sort(), wanted);
  assert.deepEqual(fs.readdirSync(dir).sort(), wanted.map((id) => `${id}.webp`).sort());
});

test("advisor photos: free licence, named artist, small file", () => {
  for (const [id, p] of Object.entries(photos)) {
    assert.match(p.license, /^(CC0|Public domain)$/, id);
    assert.ok(p.file && p.artist, id);
    assert.ok(fs.statSync(new URL(`${id}.webp`, dir)).size < 120_000, id);
  }
});
