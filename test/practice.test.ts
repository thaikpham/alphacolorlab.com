import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import practiceData from "../data/practice.json" with { type: "json" };
import { evaluate, focal35, tonesOf, type Check, type Practice } from "../lib/practice.ts";
import type { Exif } from "../lib/exif.ts";
import { byId, course } from "../lib/blog.ts";

const practices = practiceData as Record<string, Practice>;
const rules = JSON.parse(readFileSync(new URL("../data/article-rules.json", import.meta.url), "utf8"));
const names = { program: { 1: "M", 3: "A" }, metering: { 3: "Điểm", 5: "Đa điểm" } } as { program: Record<number, string>; metering: Record<number, string> };
const base: Exif = { make: "SONY", model: "ZV-E10", lens: null, focalLength: 50, focalLength35: 75, fNumber: 5.6, exposureTime: 1 / 80, iso: 400, exposureBias: 0, flash: 16, exposureProgram: 3, meteringMode: 5, whiteBalance: 0 };
const run = (c: object, e: Partial<Exif> = {}, tones: { bright: number; dark: number } | null = null) => evaluate({ label: "", fix: "", ...c } as Check, { ...base, ...e }, tones, names);

test("mọi phần thực hành thuộc một bài chính, có tiêu chí hợp lệ, chữ theo article-rules", () => {
  const lessons = new Set(course().flatMap((c) => c.lessons.map((l) => l.href)));
  const kinds = new Set(["program", "metering", "handheld", "shutter", "aperture", "iso", "focal", "bias", "wb", "flash", "bright", "dark"]);
  for (const [id, p] of Object.entries(practices)) {
    assert.ok(byId(id) && lessons.has(`/blog/${id}`), id);
    assert.ok(p.checks.length > 0 && p.checks.every((c) => kinds.has(c.t)), id);
    assert.equal(new Set(p.checks.map((c) => c.label)).size, p.checks.length, id);
    for (const t of [p.task, ...p.checks.flatMap((c) => [c.label, c.fix])])
      for (const b of rules.bannedPhrases) assert.ok(!new RegExp(b.pattern, b.flags).test(t), `${id}: ${b.id}: ${t}`);
  }
});

test("cầm tay: so tốc độ với 1 chia tiêu cự tương đương, 1/80 đủ cho 75mm", () => {
  assert.deepEqual(run({ t: "handheld" }), { state: "ok", value: "1/80, 75mm" });
  assert.equal(run({ t: "handheld" }, { exposureTime: 1 / 60 }).state, "no");
  assert.equal(run({ t: "handheld" }, { exposureTime: null }).state, "unknown");
});

test("tiêu cự tương đương: số máy ghi, không có thì theo khổ cảm biến, máy lạ thì không đoán", () => {
  assert.equal(focal35(base), 75);
  assert.equal(focal35({ ...base, focalLength35: null }), 75);
  assert.equal(focal35({ ...base, focalLength35: null, model: "ILCE-7CM2" }), 50);
  assert.equal(focal35({ ...base, focalLength35: null, model: "ZV-E1" }), 50);
  assert.equal(focal35({ ...base, focalLength35: null, model: "ILCE-6400" }), 75);
  assert.equal(focal35({ ...base, focalLength35: null, model: "iPhone 17" }), null);
});

test("chế độ, đo sáng, bù sáng, cân bằng trắng, flash", () => {
  assert.deepEqual(run({ t: "program", is: [3] }), { state: "ok", value: "A" });
  assert.deepEqual(run({ t: "program", is: [3] }, { exposureProgram: 1 }), { state: "no", value: "M" });
  assert.equal(run({ t: "program", is: [3] }, { exposureProgram: 0 }).state, "unknown");
  assert.deepEqual(run({ t: "metering", is: [3] }), { state: "no", value: "Đa điểm" });
  assert.equal(run({ t: "bias", is: "minus" }, { exposureBias: -1 }).state, "ok");
  assert.equal(run({ t: "bias", is: "any" }).state, "no");
  assert.deepEqual(run({ t: "wb" }), { state: "no", value: "AWB" });
  assert.deepEqual(run({ t: "wb" }, { whiteBalance: 1 }), { state: "ok" });
  assert.equal(run({ t: "flash" }).state, "no");
  assert.equal(run({ t: "flash" }, { flash: 9 }).state, "ok");
});

test("khoảng giá trị nhận đúng mốc máy ghi", () => {
  const pan = practices["panning-tren-sony"].checks.find((c) => c.t === "shutter")!;
  for (const [t, ok] of [[1 / 500, false], [1 / 250, true], [1 / 60, true], [1 / 15, true], [1 / 8, false]] as const) assert.equal(run(pan, { exposureTime: t }).state, ok ? "ok" : "no", String(t));
  const long = practices["phoi-sang-dai-tren-sony"].checks.find((c) => c.t === "aperture")!;
  for (const [f, ok] of [[5.6, false], [8, true], [11, true], [16, false]] as const) assert.equal(run(long, { fNumber: f }).state, ok ? "ok" : "no", String(f));
});

test("vùng cháy và vùng đen: đếm từ điểm ảnh; RAW không mở được thì không đo", () => {
  const px = new Uint8ClampedArray([255, 255, 255, 255, 255, 0, 0, 255, 0, 0, 0, 255, 120, 120, 120, 255]);
  assert.deepEqual(tonesOf(px), { bright: 0.25, dark: 0.25 });
  assert.equal(run({ t: "bright", max: 0.02 }, {}, { bright: 0.05, dark: 0 }).state, "no");
  assert.equal(run({ t: "dark", min: 0.03 }, {}, { bright: 0, dark: 0.2 }).state, "ok");
  assert.equal(run({ t: "bright", max: 0.02 }).state, "unknown");
});
