import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import products from "../data/products.json" with { type: "json" };
import { introSlugs, productIntro } from "../lib/productIntros.ts";

const rules = JSON.parse(readFileSync(join(process.cwd(), "data/article-rules.json"), "utf-8"));
// Câu cấm của bài viết áp dụng cho từng câu giới thiệu (bỏ luật đếm số lần trong cả bài)
const banned = (rules.bannedPhrases as { id: string; pattern: string; flags: string; max?: number }[])
  .filter((r) => r.max === undefined)
  .map((r) => ({ id: r.id, re: new RegExp(r.pattern, r.flags) }));

const kindOf = new Map(products.map((p) => [p.slug, p.kind]));
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

test("product intros: every product (camera, lens, accessory) has one, unknown slugs none", () => {
  assert.deepEqual(products.filter((p) => !productIntro(p.slug)).map((p) => p.slug), []);
  assert.deepEqual(introSlugs().filter((s) => !kindOf.has(s)), []);
  assert.equal(productIntro("$comment"), undefined);
});

test("product intros: shape and length stay a short article", () => {
  for (const slug of introSlugs()) {
    const i = productIntro(slug)!;
    for (const s of [i.segment, i.audience, i.best]) assert.ok(typeof s === "string" && s.endsWith("."), `${slug}: ${s}`);
    assert.ok(i.points.length >= 2 && i.points.length <= 4, `${slug}: points`);
    assert.ok(i.uses.length >= 2 && i.uses.length <= 4, `${slug}: uses`);
    for (const p of i.points) assert.ok(p.endsWith("."), `${slug}: ${p}`);
    for (const [need, how] of i.uses) {
      assert.ok(need.length > 0 && need.length <= 28 && !/[.:]$/.test(need), `${slug}: ${need}`);
      assert.ok(how.endsWith("."), `${slug}: ${how}`);
    }
    assert.equal(new Set(i.uses.map(([n]) => n)).size, i.uses.length, `${slug}: uses repeat`);
    const total = words([i.segment, i.audience, i.best, ...i.points, ...i.uses.flat()].join(" "));
    // Phụ kiện đơn giản (nắp, dây đeo) được ngắn hơn máy ảnh và ống kính
    const min = kindOf.get(slug) === "accessory" ? 70 : 95;
    assert.ok(total >= min && total <= 320, `${slug}: ${total} words`);
  }
});

test("product intros: follow the article phrase rules", () => {
  for (const slug of introSlugs()) {
    const i = productIntro(slug)!;
    for (const s of [i.segment, i.audience, i.best, ...i.points, ...i.uses.flat()]) {
      for (const { id, re } of banned) assert.ok(!re.test(s), `${slug} [${id}]: ${s}`);
      assert.ok(!/giải mã/i.test(s), `${slug}: ${s}`);
    }
  }
});
