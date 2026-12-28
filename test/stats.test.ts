import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STATS_DATASET, STATS_ON, optedOut, parseStat } from "../lib/stats.ts";

const known = { counts: { "/blog/bai-a": 3 }, bodies: ["a7-v"], sets: ["bo-a"] };

test("thống kê bật ở lib/stats.ts khi và chỉ khi wrangler.jsonc có binding, cùng tên dataset", () => {
  const text = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const live = text.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  assert.equal(live.includes("COURSE_STATS"), STATS_ON);
  assert.ok(text.includes(`"dataset": "${STATS_DATASET}"`));
});

test("hành trình khách: chỉ nhận lối, máy và bộ có thật", () => {
  for (const s of [{ e: "need", h: "buy" }, { e: "advice", h: "advice" }, { e: "own", h: "a7-v" }, { e: "zip", h: "bo-a" }] as const)
    assert.deepEqual(parseStat(JSON.stringify({ ...s, q: 1, answers: ["x"] }), known), s);
  for (const s of [{ e: "need", h: "khac" }, { e: "advice", h: "a7-v" }, { e: "own", h: "may-la" }, { e: "zip", h: "a7-v" }, { e: "own" }, { e: "open", h: "a7-v" }])
    assert.equal(parseStat(JSON.stringify(s), known), null, JSON.stringify(s));
});

test("chỉ nhận ba sự kiện của bài có thật, bỏ mọi trường khác", () => {
  assert.deepEqual(parseStat('{"e":"open","h":"/blog/bai-a","user":"x","q":1}', known), { e: "open", h: "/blog/bai-a" });
  assert.deepEqual(parseStat('{"e":"miss","h":"/blog/bai-a","q":2}', known), { e: "miss", h: "/blog/bai-a", q: 2 });
  for (const bad of ['{"e":"miss","h":"/blog/bai-a","q":3}', '{"e":"miss","h":"/blog/bai-a"}', '{"e":"xem","h":"/blog/bai-a"}', '{"e":"open","h":"/blog/khac"}', '{"e":"open","h":"toString"}', "null", "x", JSON.stringify({ e: "open", h: "/blog/bai-a", x: "a".repeat(400) })])
    assert.equal(parseStat(bad, known), null, bad.slice(0, 60));
});

test("trình duyệt xin không theo dõi thì không gửi", () => {
  assert.ok(optedOut({ doNotTrack: "1" }));
  assert.ok(optedOut({ globalPrivacyControl: true }));
  assert.ok(!optedOut({ doNotTrack: null }));
});

test("route thống kê không đọc gì nhận ra người dùng", () => {
  const src = readFileSync(new URL("../app/stats/route.ts", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(src, /cookie|user-agent|connecting-ip|forwarded|\.cf\b/i);
});
