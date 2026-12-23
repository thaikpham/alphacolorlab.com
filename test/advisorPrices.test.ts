import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../data/prices.json" with { type: "json" };
import { isAdvice, LEVELS } from "../lib/advisor/advice.ts";
import { millions, rangeOf, STRETCH } from "../lib/advisor/budget.ts";
import { cameraPool } from "../lib/advisor/cameras.ts";
import { outOf } from "../lib/advisor/fit.ts";
import { pickAdvice } from "../lib/advisor/pick.ts";
import { priceOf, PRICE_DATE, setPrice, totalOf } from "../lib/advisor/prices.ts";
import { questionsFor, type Answers, type Owned } from "../lib/advisor/questions.ts";
import { wiki } from "../app/content.ts";
import { productBySlug, products } from "../lib/wiki.ts";

const NONE: Owned = { body: [], lens: [], acc: [] };
const NEW: Answers = { start: ["phone"], use: ["kids"], medium: ["photo"], miss: ["blur"], look: ["bokeh"], spend: ["70"], worry: ["none"], dream: ["portrait"], tone: ["warm"], pace: ["once"] };
const top = (a: Answers) => rangeOf(a)![1] * 1e6;

test("data/prices.json: món có thật, giá là số đồng nguyên, ghi nguồn và ngày xem", () => {
  assert.match(data.source, /^https:\/\/www\.sony\.com\.vn/);
  assert.match(PRICE_DATE, /^\d{2}\/\d{2}\/\d{4}$/);
  for (const [slug, vnd] of Object.entries(data.items)) {
    assert.ok(productBySlug(slug), slug);
    assert.ok(Number.isInteger(vnd) && vnd > 500_000 && vnd < 500_000_000, slug);
  }
  // Mọi máy được tư vấn đều có giá
  for (const c of cameraPool()) assert.ok(c.from && c.from * 1e6 >= priceOf(c.slug)!, c.slug);
  for (const p of products().filter((x) => x.kind === "camera" && !priceOf(x.slug))) assert.equal(p.slug, "venice-2");
});

test("bộ kit: đúng máy và ống, đắt hơn thân máy, thay cho giá mua rời", () => {
  for (const [body, lens, vnd] of data.kits as [string, string, number][]) {
    assert.equal(productBySlug(body)?.kind, "camera");
    assert.equal(productBySlug(lens)?.kind, "lens");
    assert.ok(vnd > priceOf(body)!, body);
    assert.equal(setPrice(body, lens), vnd);
    assert.equal(totalOf([body, lens, "np-fz100"]), vnd + priceOf("np-fz100")!);
  }
  // Ống chỉ bán theo máy thì không có giá khi mua cùng máy khác
  assert.equal(setPrice("a7c", "fe-28-70mm-f3-5-5-6-oss"), undefined);
  assert.equal(millions(16_681_091), "16,7");
});

test("đáp án khoảng đầu tư: mỗi đáp án trừ 'chưa chắc' là một khoảng, các khoảng nối nhau", () => {
  for (const id of ["spend", "add"]) {
    const ranges = wiki.advisor.questions.find((q) => q.id === id)!.options.map(([o]) => rangeOf({ [id]: [o] }));
    assert.equal(ranges.at(-1), undefined);
    ranges.slice(0, -1).forEach((r, i) => assert.equal(r![0], i ? ranges[i - 1]![1] : 0));
    assert.equal(ranges.at(-2)![1], Infinity);
  }
});

function* every(picked: Answers): Generator<Answers> {
  const q = questionsFor(picked).find((x) => !picked[x.id]);
  if (!q) { yield picked; return; }
  for (const [id] of q.options) yield* every({ ...picked, [q.id]: [id] });
}

test("người mua bộ mới: mức nên mua nằm trong khoảng đã chọn, phần vượt được ghi đúng, mức trên không rẻ hơn mức dưới", () => {
  let n = 0, inRange = 0, near = 0;
  for (const spend of ["25", "40", "70", "120"]) for (const a of every({ start: ["phone"], spend: [spend], tone: ["warm"], dream: ["portrait"] })) {
    if (n++ % 13) continue;
    const { tiers, pick, pickWhy } = pickAdvice({ answers: a, owned: NONE }), why = JSON.stringify(a);
    for (const l of LEVELS) {
      assert.equal(tiers[l].total, totalOf(tiers[l].items.map((i) => i.slug)), why);
      assert.equal(tiers[l].over ?? 0, Math.max(0, tiers[l].total! - top(a)), why);
      // Chỉ thẻ nhớ được phép chưa có giá
      for (const i of tiers[l].items) assert.ok(i.price || i.kit || productBySlug(i.slug)!.group === "memory-card", `${i.slug} ${why}`);
    }
    assert.ok(tiers.good.total! < tiers.better.total! && tiers.better.total! < tiers.best.total!, why);
    if (!tiers[pick].over) inRange++;
    else {
      assert.equal(pick, "good", why);
      assert.doesNotMatch(pickWhy, /nằm trong khoảng/, why);
    }
    if (tiers.best.total! <= top(a) * (STRETCH + 0.05)) near++;
  }
  const seen = Math.ceil(n / 13);
  assert.ok(inRange / seen > 0.9, `trong khoảng ${inRange}/${seen}`);
  assert.ok(near / seen > 0.8, `mức cao nhất gần khoảng ${near}/${seen}`);
});

test("đổi khoảng đầu tư thì đổi bộ; máy vượt khoảng bị loại kèm lý do", () => {
  const body = (spend: string) => { const x = pickAdvice({ answers: { ...NEW, spend: [spend] }, owned: NONE }); return x.tiers[x.pick].body; };
  assert.deepEqual(["25", "40", "70", "120"].map(body), ["zv-e10", "a7c", "a7c-ii", "a7-v"]);
  const a1 = cameraPool().find((c) => c.slug === "a1-ii")!;
  assert.equal(outOf(a1, { start: ["phone"], spend: ["40"] }), "over");
  assert.equal(outOf(a1, { start: ["phone"], spend: ["max"] }), null);
});

test("người đã có máy: chi thêm ít thì giữ máy, chi thêm nhiều thì đổi máy; ống không đắt hơn hẳn thân máy", () => {
  const { use: _use, miss: _miss, spend: _spend, ...rest } = NEW;
  const owned = { body: ["zv-e10"], lens: ["e-pz-16-50mm-f3-5-5-6-oss"], acc: [] };
  const ask = (add: string) => pickAdvice({ answers: { ...rest, start: ["own"], pain: ["bokeh"], add: [add] }, owned }).tiers;
  for (const l of LEVELS) assert.equal(ask("10")[l].body, "zv-e10");
  assert.notEqual(ask("50").better.body, "zv-e10");
  for (const add of ["10", "25", "50", "100", "max"]) for (const t of Object.values(ask(add))) if (t.body === "zv-e10") for (const i of t.items) assert.ok((i.price ?? 0) < 20e6, i.slug);
});

test("giá hỏng trong kết quả đã lưu thì bỏ kết quả", () => {
  const good = pickAdvice({ answers: NEW, owned: NONE });
  assert.ok(isAdvice(JSON.parse(JSON.stringify(good))));
  assert.ok(!isAdvice({ ...good, tiers: { ...good.tiers, good: { ...good.tiers.good, total: "x" } } }));
});
