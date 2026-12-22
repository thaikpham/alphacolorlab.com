import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { STATS_DATASET, STATS_ON, optedOut, parseStat } from "../lib/stats.ts";

const counts = { "/blog/bai-a": 3 };

test("thống kê bật ở lib/stats.ts khi và chỉ khi wrangler.jsonc có binding, cùng tên dataset", () => {
  const text = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const live = text.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  assert.equal(live.includes("COURSE_STATS"), STATS_ON);
  assert.ok(text.includes(`"dataset": "${STATS_DATASET}"`));
});

test("chỉ nhận ba sự kiện của bài có thật, bỏ mọi trường khác", () => {
  assert.deepEqual(parseStat('{"e":"open","h":"/blog/bai-a","user":"x","q":1}', counts), { e: "open", h: "/blog/bai-a" });
  assert.deepEqual(parseStat('{"e":"miss","h":"/blog/bai-a","q":2}', counts), { e: "miss", h: "/blog/bai-a", q: 2 });
  for (const bad of ['{"e":"miss","h":"/blog/bai-a","q":3}', '{"e":"miss","h":"/blog/bai-a"}', '{"e":"xem","h":"/blog/bai-a"}', '{"e":"open","h":"/blog/khac"}', '{"e":"open","h":"toString"}', "null", "x", JSON.stringify({ e: "open", h: "/blog/bai-a", x: "a".repeat(400) })])
    assert.equal(parseStat(bad, counts), null, bad.slice(0, 60));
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
