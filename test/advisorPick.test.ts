import { test } from "node:test";
import assert from "node:assert/strict";
import rules from "../data/advisor-rules.json" with { type: "json" };
import { isAdvice, LEVELS } from "../lib/advisor/advice.ts";
import { catalogItem, lessonTitle, recipeName } from "../lib/advisor/catalog.ts";
import { checkAdvice } from "../lib/advisor/check.ts";
import { pickAdvice } from "../lib/advisor/pick.ts";
import { questionsFor, type Answers, type Owned, type Question } from "../lib/advisor/questions.ts";
import { productBySlug } from "../lib/wiki.ts";

const NONE: Owned = { body: [], lens: [], acc: [] };
const NEW: Answers = { start: ["new"], use: ["family"], medium: ["photo"], place: ["indoor"], motion: ["walk"], look: ["bokeh"], tone: ["warm"], carry: ["day"], pace: ["once"] };
const { use: _use, ...rest } = NEW;
const OWN: Answers = { ...rest, start: ["own"], pain: ["bokeh"] };
const KIT: Owned = { body: ["zv-e10"], lens: ["e-pz-16-50mm-f3-5-5-6-oss"], acc: [] };

/** Mọi cách trả lời một câu. Thứ tự hai đáp án chỉ có nghĩa ở câu pain. */
function choices(q: Question): string[][] {
  const ids = q.options.map(([id]) => id);
  const pairs = (q.max ?? 1) > 1 ? ids.flatMap((x, i) => ids.filter((y, j) => (q.id === "pain" ? j !== i : j > i)).map((y) => [x, y])) : [];
  return [...ids.map((x) => [x]), ...pairs];
}
function* every(qs: Question[], picked: Answers = {}): Generator<Answers> {
  const [q, ...more] = qs;
  if (!q) { yield picked; return; }
  for (const c of choices(q)) yield* every(more, { ...picked, [q.id]: c });
}
function clean(answers: Answers, owned: Owned) {
  const advice = pickAdvice({ answers, owned });
  const wrong = checkAdvice(advice, { answers, owned });
  if (wrong.length) assert.fail(`${wrong.join("\n")}\n${JSON.stringify({ answers, owned })}`);
  return advice;
}

test("người chưa có máy: mọi tổ hợp câu trả lời đều qua bộ kiểm và mức trên luôn hơn mức dưới", () => {
  let n = 0;
  for (const a of every(questionsFor({ start: ["new"] }).filter((q) => q.id !== "start" && q.id !== "tone"))) {
    const advice = clean({ ...a, start: ["new"], tone: ["warm"] }, NONE);
    for (const l of ["better", "best"] as const) assert.match(advice.tiers[l].summary, /^Hơn mức/, JSON.stringify(a));
    n++;
  }
  assert.ok(n > 50_000, String(n));
});

test("người đã có máy: mọi vấn đề, nhiều loại túi đồ đều qua bộ kiểm", () => {
  const bags: Owned[] = [
    KIT,
    { body: ["zv-e10"], lens: [], acc: [] },
    { body: ["a6400"], lens: ["e-18-135mm-f3-5-5-6-oss", "e-35mm-f1-8-oss"], acc: ["ecm-g1", "np-fw50"] },
    { body: ["a6700"], lens: ["e-16-55mm-f2-8-g", "e-70-350mm-f4-5-6-3-g-oss"], acc: ["gp-vpt2bt"] },
    { body: ["a7c-ii"], lens: ["fe-28-60mm-f4-5-6"], acc: [] },
    // Chỉ có ống APS-C cho máy full-frame: coi như chưa có ống
    { body: ["a7-iv"], lens: ["e-35mm-f1-8-oss"], acc: [] },
    { body: ["a1-ii"], lens: ["fe-24-70mm-f2-8-gm-ii", "fe-70-200mm-f2-8-gm-oss-ii"], acc: ["hvl-f60rm2", "ecm-m1"] },
    { body: ["fx3"], lens: ["fe-pz-16-35mm-f4-g"], acc: ["ecm-w3s"] },
    { body: ["rx100-vii"], lens: [], acc: ["np-bx1"] },
    { body: ["zv-1f", "hx99"], lens: [], acc: [] },
    { body: ["a6100", "a7r-v"], lens: ["fe-85mm-f1-8", "fe-50mm-f1-8", "fe-90mm-f2-8-macro-g-oss"], acc: ["np-fz100", "sf-m", "sf-uz", "sf-mt", "gp-vpt2bt", "hvl-f28rma", "ecm-g1", "ecm-m1", "ecm-w3s"] },
  ];
  let i = 0;
  for (const a of every(questionsFor({ start: ["own"] }).filter((q) => q.id !== "start" && q.id !== "tone"))) {
    // Lấy mẫu 1/7 cho nhanh; chạy đủ mất khoảng 35 giây
    if (i++ % 7 === 0) clean({ ...a, start: ["own"], tone: ["film"] }, bags[(i / 7 | 0) % bags.length]);
  }
  assert.ok(i > 300_000, String(i));
});

test("đã có máy: mức đầu giữ máy, vấn đề do cài đặt thì khuyên chưa mua, nhiễu và xóa phông thì không", () => {
  const a = clean(OWN, KIT);
  assert.equal(a.tiers.good.body, "zv-e10");
  assert.deepEqual(a.tiers.good.items.map((x) => x.slug), ["e-35mm-f1-8-oss"]);
  assert.equal(a.wait, null);
  assert.ok(isAdvice(a));
  const blur = clean({ ...OWN, pain: ["blur", "color"] }, KIT);
  assert.ok(blur.wait);
  assert.ok(blur.lessons.includes("/blog/anh-mo-vi-rung-tay"));
  assert.equal(clean({ ...OWN, pain: ["blur", "noise"] }, KIT).wait, null);
});

test("cùng câu trả lời thì cùng kết quả; mua một lần thì chọn mức giữa, còn lại chọn mức đầu", () => {
  assert.deepEqual(pickAdvice({ answers: NEW, owned: NONE }), pickAdvice({ answers: NEW, owned: NONE }));
  assert.equal(clean(NEW, NONE).pick, "better");
  assert.equal(clean({ ...NEW, pace: ["grow"] }, NONE).pick, "good");
  assert.equal(LEVELS[0], "good");
});

test("data/advisor-rules.json: món, bài học, công thức có thật; câu chữ đúng luật viết", () => {
  const { kits, ladders, lighter, indoor, jobs, wait, recipes } = rules;
  const slugs = [kits, ladders, lighter, Object.entries(indoor)].flatMap((x) => JSON.stringify(x).match(/"[a-z0-9-]+"(?!:)/g)!.map((s) => s.slice(1, -1)));
  for (const s of slugs) assert.ok(catalogItem(s), s);
  for (const s of [...rules.ai, ...rules.tracking, ...rules.burst, ...rules.noFlash, ...Object.keys(rules.rank), ...Object.keys(rules.compactLens)]) assert.equal(productBySlug(s)?.kind, "camera", s);
  for (const l of [...Object.values(jobs), ...Object.values(wait)].flatMap((j) => j.lessons)) assert.ok(lessonTitle(l), l);
  for (const r of Object.values(recipes)) assert.ok(recipeName(r), r);
  const strings = JSON.stringify(rules).match(/"[^"]*\s[^"]*"/g)!;
  assert.ok(strings.length > 100);
  for (const s of strings) assert.doesNotMatch(s, /[!—]|\bAI chọn\b|triệu|\bgiá\b/, s);
});
