import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyOf, rawApply } from "../lib/apply.ts";
import { course } from "../lib/blog.ts";
import { cameraModels } from "../app/content.ts";

const rules = JSON.parse(readFileSync(new URL("../data/article-rules.json", import.meta.url), "utf8"));

test("phần Trên máy của bạn: bài có thật, đủ mọi máy có hướng dẫn, công thức có thật, chữ theo article-rules", () => {
  const all = new Set(course().flatMap((c) => c.lessons.map((l) => l.href)));
  for (const href of Object.keys(rawApply)) {
    assert.ok(all.has(href), href);
    const a = applyOf(href)!;
    for (const m of cameraModels) {
      const tip = a.tips[m.id];
      assert.ok(tip && tip.length <= 260, `${href} ${m.id}: ${tip?.length}`);
      for (const b of rules.bannedPhrases) assert.ok(!new RegExp(b.pattern, b.flags).test(tip), `${href} ${m.id}: ${b.id}`);
    }
  }
  assert.equal(applyOf("/blog/khong-co"), undefined);
});
