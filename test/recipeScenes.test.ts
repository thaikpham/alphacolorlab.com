import { test } from "node:test";
import assert from "node:assert/strict";
import { colorBank } from "../app/content.ts";
import { matchTags } from "../lib/lensTags.ts";
import { recipeScenes, SCENE_IDS } from "../lib/recipeScenes.ts";
import presets from "../lib/zve10/presets.ts";

const groups = colorBank.filter.groups;
const chips = groups.flatMap((g) => g.chips.map(([id]) => id));
const tagged = presets.map((p) => ({ id: p.id, tags: recipeScenes(p.id) }));
const ids = (...on: string[]) => matchTags(tagged, new Set(on), groups).map((p) => p.id);

test("mỗi công thức có đúng một dòng nhãn, kể cả khi không nêu tình huống", () => {
  assert.deepEqual([...SCENE_IDS].sort(), presets.map((p) => p.id).sort());
});

test("mọi nhãn đều có chip, mọi chip có ít nhất hai công thức", () => {
  for (const p of tagged) for (const t of p.tags) assert.ok(chips.includes(t), `${p.id}: nhãn lạ ${t}`);
  for (const c of chips) assert.ok(ids(c).length >= 2, `${c}: chỉ có ${ids(c).length}`);
});

test("trong một nhóm là hoặc, giữa hai nhóm là và", () => {
  assert.deepEqual(ids("portrait", "golden"), ["pp-066"]);
  assert.deepEqual(new Set(ids("food", "festive")), new Set([...ids("food"), ...ids("festive")]));
});
