import { test } from "node:test";
import assert from "node:assert/strict";
import kits from "../data/advisor-kits.json" with { type: "json" };
import rules from "../data/advisor-rules.json" with { type: "json" };
import { isAdvice, LEVELS } from "../lib/advisor/advice.ts";
import { catalogItem, lessonTitle, recipeName } from "../lib/advisor/catalog.ts";
import { checkAdvice } from "../lib/advisor/check.ts";
import facts from "../data/advisor-cameras.json" with { type: "json" };
import { cameraPool, cameras } from "../lib/advisor/cameras.ts";
import { outOf, REASONS } from "../lib/advisor/fit.ts";
import { jobOf } from "../lib/advisor/kits.ts";
import { pickAdvice } from "../lib/advisor/pick.ts";
import { questionsFor, type Answers, type Owned, type Question } from "../lib/advisor/questions.ts";
import { productBySlug, products } from "../lib/wiki.ts";
import { wiki } from "../app/content.ts";

const NONE: Owned = { body: [], lens: [], acc: [] };
const NEW: Answers = { start: ["phone"], use: ["kids"], medium: ["photo"], miss: ["blur"], look: ["bokeh"], spend: ["unsure"], worry: ["none"], dream: ["portrait"], tone: ["warm"], pace: ["once"] };
const { use: _use, miss: _miss, spend: _spend, ...rest } = NEW;
const OWN: Answers = { ...rest, start: ["own"], pain: ["bokeh"], add: ["unsure"] };
const KIT: Owned = { body: ["zv-e10"], lens: ["e-pz-16-50mm-f3-5-5-6-oss"], acc: [] };

/** Mọi cách trả lời một câu. Thứ tự hai đáp án chỉ có nghĩa ở câu pain. */
function choices(q: Question): string[][] {
  const ids = q.options.map(([id]) => id);
  const pairs = (q.max ?? 1) > 1 ? ids.flatMap((x, i) => ids.filter((y, j) => (q.id === "pain" ? j !== i : j > i)).map((y) => [x, y])) : [];
  return [...ids.map((x) => [x]), ...pairs];
}
/** Mọi tổ hợp của một nhánh. Màu chỉ đổi công thức nên giữ một đáp án. */
function* every(picked: Answers): Generator<Answers> {
  const q = questionsFor(picked).find((x) => !picked[x.id]);
  if (!q) { yield picked; return; }
  for (const c of choices(q)) yield* every({ ...picked, [q.id]: c });
}
const left = (a: Answers) => new Set(cameras().filter((c) => !outOf(c, a)).map((c) => c.slug));
function clean(answers: Answers, owned: Owned) {
  const advice = pickAdvice({ answers, owned });
  const wrong = checkAdvice(advice, { answers, owned });
  if (wrong.length) assert.fail(`${wrong.join("\n")}\n${JSON.stringify({ answers, owned })}`);
  return advice;
}

test("người chưa có máy: cứ 11 tổ hợp câu trả lời thử một, đều qua bộ kiểm, máy nằm trong số còn hợp, mức trên luôn hơn mức dưới", () => {
  let n = 0;
  const seen = new Set<string>();
  for (const start of ["phone", "other"]) for (const a of every({ start: [start], tone: ["warm"], dream: ["portrait"] })) {
    if (n++ % 11) continue;
    const advice = clean(a, NONE), fit = left(a);
    for (const l of LEVELS) { assert.ok(fit.has(advice.tiers[l].body), JSON.stringify(a)); seen.add(advice.tiers[l].body); }
    for (const l of ["better", "best"] as const) assert.match(advice.tiers[l].summary, /^Hơn mức/, JSON.stringify(a));
  }
  assert.ok(n > 100_000, String(n));
  // Không chỉ xoay quanh vài máy: từ máy ống liền tới trần tư vấn
  assert.ok(seen.size >= 15, [...seen].join());
  for (const s of ["rx100-vii", "zv-e10", "a6400", "a6700", "a7c-ii", "a7-v", "fx5", "a1-ii", "a9-iii", "a7r-vi"]) assert.ok(seen.has(s), `chưa bao giờ gợi ý ${s}: ${[...seen].join()}`);
});

test("pool là mọi máy ảnh trong Product Wiki, trừ ba máy quay quá chuyên nghiệp", () => {
  const all = products().filter((p) => p.kind === "camera").map((p) => p.slug);
  assert.deepEqual(Object.keys(facts).sort(), [...all].sort());
  assert.deepEqual(all.filter((s) => !cameras().some((c) => c.slug === s)).sort(), ["fr7", "fx6", "venice-2"]);
  for (const c of cameraPool()) assert.ok(!("shop" in c), c.slug);
  for (const r of REASONS) assert.ok(wiki.advisor.lineup.out[r], r);
});

test("câu hỏi có tác dụng: đổi người chụp, tấm hình bị hụt, nỗi lo cồng kềnh hay cách mua thì đổi bộ; dự định đổi món tiếp theo", () => {
  const kit = (a: Answers) => { const { look, ...more } = { ...NEW, ...a }; const x = clean(questionsFor(more).some((q) => q.id === "look") ? { ...more, look } : more, NONE); return LEVELS.map((l) => x.tiers[l].items.map((i) => i.slug).join()).join("|"); };
  for (const change of [{ use: ["stage"] } as Answers, { miss: ["reach"] }, { worry: ["bulky"] }, { pace: ["try"] }, { medium: ["video"] }]) assert.notEqual(kit(change), kit({}), JSON.stringify(change));
  assert.notEqual(clean({ ...NEW, dream: ["flash"] }, NONE).next.slug, clean(NEW, NONE).next.slug);
  assert.equal(jobOf({ use: ["travel"], miss: ["wide"], look: ["scene"] }), "wide");
});

test("máy còn hợp: bắt đầu từ cả pool, chỉ thu hẹp dần, lúc nào cũng còn máy", () => {
  assert.equal(left({ start: ["phone"] }).size, cameras().length);
  const walk = (a: Answers, before: Set<string>) => {
    const now = left(a);
    assert.ok(now.size >= 2, JSON.stringify(a));
    for (const s of now) assert.ok(before.has(s), `${s} quay lại: ${JSON.stringify(a)}`);
    const q = questionsFor(a).find((x) => !a[x.id] && x.id !== "tone" && x.id !== "dream");
    if (q) for (const c of choices(q)) walk({ ...a, [q.id]: c }, now);
  };
  walk({ start: ["phone"] }, left({ start: ["phone"] }));
});

test("món tiếp theo không trùng việc với ống đã mua, và mở ra điều khách muốn thử", () => {
  // Bộ có ống 50mm F1.8 thì không gợi ý thêm ống cùng tiêu cự, mà mở ra ảnh chân dung
  const a = clean(NEW, NONE);
  assert.ok(a.tiers.better.items.some((i) => i.slug === "fe-50mm-f1-8"));
  assert.equal(a.next.slug, "fe-85mm-f1-8");
  const far = clean({ ...NEW, use: ["client"], miss: ["noise"], dream: ["reach"] }, NONE);
  assert.match(far.next.slug, /200mm/);
  // Máy ống liền thì bước tiếp theo là máy thay được ống
  const small = clean({ ...NEW, use: ["travel"], miss: ["shake"], look: ["story"], worry: ["bulky"], pace: ["try"] }, NONE);
  assert.equal(small.tiers.good.body, "rx100-vii");
  assert.equal(small.next.slug, "a6700");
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
    { body: ["zv-1f", "rx10-v"], lens: [], acc: [] },
    { body: ["a6400", "a7r-v"], lens: ["fe-85mm-f1-8", "fe-50mm-f1-8", "fe-90mm-f2-8-macro-g-oss"], acc: ["np-fz100", "sf-m", "sf-uz", "sf-mt", "gp-vpt2bt", "hvl-f28rma", "ecm-g1", "ecm-m1", "ecm-w3s"] },
  ];
  let i = 0;
  const dreams = wiki.advisor.questions.find((q) => q.id === "dream")!.options.map(([id]) => id);
  for (const a of every({ start: ["own"], tone: ["film"], dream: ["portrait"] })) {
    // Lấy mẫu 1/17 cho nhanh, mỗi mẫu một túi đồ và một dự định
    if (i++ % 17 === 0) clean({ ...a, dream: [dreams[(i / 17 | 0) % dreams.length]] }, bags[(i / 17 | 0) % bags.length]);
  }
  assert.ok(i > 100_000, String(i));
});

test("đã có máy: mức đầu giữ máy, vấn đề do cài đặt thì khuyên chưa mua, nhiễu và xóa phông thì không", () => {
  const a = clean(OWN, KIT);
  assert.equal(a.tiers.good.body, "zv-e10");
  assert.deepEqual(a.tiers.good.items.map((x) => x.slug), ["e-50mm-f1-8-oss"]);
  // Mức cao nhất phải là máy hơn thật, không phải máy cùng đời khác tên
  assert.ok(["a6700", "a7c", "a7c-ii"].includes(a.tiers.best.body), a.tiers.best.body);
  assert.equal(a.wait, null);
  assert.ok(isAdvice(a));
  const blur = clean({ ...OWN, pain: ["blur", "color"] }, KIT);
  assert.ok(blur.wait);
  assert.ok(blur.lessons.includes("/blog/anh-mo-vi-rung-tay"));
  assert.equal(clean({ ...OWN, pain: ["blur", "noise"] }, KIT).wait, null);
});

test("cùng câu trả lời thì cùng kết quả; mua một lần thì chọn mức giữa khi còn trong khoảng đầu tư, còn lại chọn mức đầu", () => {
  assert.deepEqual(pickAdvice({ answers: NEW, owned: NONE }), pickAdvice({ answers: NEW, owned: NONE }));
  assert.equal(clean(NEW, NONE).pick, "better");
  assert.equal(clean({ ...NEW, pace: ["grow"] }, NONE).pick, "good");
  assert.equal(clean({ ...NEW, worry: ["dust"] }, NONE).pick, "good");
  assert.equal(LEVELS[0], "good");
});

test("data/advisor-rules.json: món, bài học, công thức có thật; câu chữ đúng luật viết", () => {
  const { jobs, wait, recipes } = rules;
  for (const j of Object.keys(kits.body)) assert.ok(j in jobs && j in wiki.advisor.result.personas && wiki.advisor.result.shop.tries[j]?.length, j);
  for (const s of [...kits.olderLenses, ...kits.shopLenses]) assert.equal(productBySlug(s)?.kind, "lens", s);
  for (const s of Object.values(rules.addOns).flat()) assert.ok(catalogItem(s), s);
  for (const s of rules.noFlash) assert.equal(productBySlug(s)?.kind, "camera", s);
  for (const l of [...Object.values(jobs), ...Object.values(wait)].flatMap((j) => j.lessons)) assert.ok(lessonTitle(l), l);
  for (const r of Object.values(recipes)) assert.ok(recipeName(r), r);
  const strings = JSON.stringify(rules).match(/"[^"]*\s[^"]*"/g)!;
  assert.ok(strings.length > 100);
  for (const s of strings) assert.doesNotMatch(s, /[!—]|\bAI chọn\b|triệu|\bgiá\b/, s);
});
