import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validatePresetSets, type PresetSet } from "../lib/presetSets.ts";
import { blankSet, copySet, fieldErrors, insertAt, moveItem, removeAt, searchSets, setsWithErrors, slugId, uniqueId } from "../lib/presetSetsEdit.ts";
import { withoutPp } from "./noPp.ts";

// The bundled data holds one set; a second one (ZV-E10 Hybrid without PP, own id and name) covers idTaken and search.
const sets = (): PresetSet[] => {
  const bundled = validatePresetSets(JSON.parse(fs.readFileSync("data/preset-sets.json", "utf8")));
  return [...bundled, { ...withoutPp(bundled[0]), name: "Bộ không PP", recommended: false }];
};
const slotName = (n: number) => `Ô ${n}`;

test("slugId và uniqueId", () => {
  assert.equal(slugId("  Bộ Đêm  "), "bo-dem");
  assert.equal(slugId("!!!"), "bo-moi");
  assert.equal(uniqueId("a", ["b"]), "a");
  assert.equal(uniqueId("a", ["a", "a-2"]), "a-3");
  const long = "x".repeat(40);
  const id = uniqueId(long, [long]);
  assert.ok(id.length <= 40 && id.endsWith("-2"));
});

test("bộ trống và bản sao đi qua validatePresetSets", () => {
  const all = sets();
  const b = { ...blankSet("Bộ mới", all.map((s) => s.id), slotName), description: "Mô tả" };
  const c = copySet({ ...all[0], recommended: true }, "Bản sao", [...all.map((s) => s.id), b.id]);
  assert.equal(b.id, "bo-moi");
  assert.equal(c.recommended, undefined);
  assert.notEqual(c.slots[0], all[0].slots[0]);
  assert.equal(validatePresetSets([...all, b, c]).length, all.length + 2);
});

test("moveItem, removeAt, insertAt", () => {
  assert.deepEqual(moveItem([1, 2, 3], 0, 2), [2, 3, 1]);
  assert.deepEqual(moveItem([1, 2, 3], 2, 0), [3, 1, 2]);
  assert.deepEqual(moveItem([1, 2, 3], 0, 5), [1, 2, 3]);
  const { list, removed } = removeAt(["a", "b", "c"], 1);
  assert.deepEqual(list, ["a", "c"]);
  assert.equal(removed, "b");
  assert.deepEqual(insertAt(list, removed, 1), ["a", "b", "c"]);
  assert.deepEqual(insertAt(["a"], "z", 9), ["a", "z"]);
});

test("fieldErrors báo đúng ô", () => {
  const all = sets();
  assert.deepEqual(fieldErrors(all[0], all, 0), {});
  assert.deepEqual(setsWithErrors(all), []);
  const bad: PresetSet = {
    ...all[0],
    name: " ",
    description: "",
    id: all[1].id,
    author: { name: "", handle: "Có Dấu", avatar: "http://x.vn/a.png", link: "ftp://x" },
    slots: [{ ...all[0].slots[0], label: "" }, all[0].slots[1], all[0].slots[2], all[0].slots[3]],
  };
  assert.deepEqual(fieldErrors(bad, all, 0), {
    name: "required",
    description: "required",
    id: "idTaken",
    authorName: "required",
    authorHandle: "handleFormat",
    authorAvatar: "https",
    authorLink: "url",
    slot0: "required",
  });
  assert.equal(fieldErrors({ ...all[0], id: "A B" }, all, 0).id, "idFormat");
  // id trùng thì cả hai bộ cùng báo lỗi
  assert.deepEqual(setsWithErrors([bad, ...all.slice(1)]), [0, 1]);
});

test("searchSets bỏ dấu, hoa thường; rỗng trả tất cả", () => {
  const all = sets();
  assert.deepEqual(searchSets(all, ""), all.map((_, i) => i));
  const i = searchSets(all, all[1].name.toUpperCase());
  assert.ok(i.includes(1));
  assert.deepEqual(searchSets(all, "zzz-khong-co"), []);
});
