import { test } from "node:test";
import assert from "node:assert";
import { DECODE_GROUPS, groupDecodeRows } from "../lib/decode/groups.ts";
import { decodeTable } from "../lib/decode/table.ts";
import { MODELS } from "../lib/decode/matrix.ts";

const EXPECTED: Record<string, string[]> = {
  exposure: [
    "shootMode", "aperture", "shutter", "iso", "isoMin", "isoMax", "isoUpper",
    "isoAutoMinSS", "isoAutoMinSSSpeed", "metering", "expComp", "exp-comp-set", "flash-mode", "steady-shot",
    "e-front-curtain", "shutter-type", "dial-wheel-ev-comp", "dro",
  ],
  af: ["focusMode", "focusArea", "facePriority", "pre-af"],
  color: ["wb", "wbKelvin", "wbShiftAuto", "wbShiftCTemp", "awb-priority", "softSkin", "pictureProfile", "ppGamma", "ppColorMode", "ppLevels"],
  display: ["autoReview", "live-view-display"],
};

test("mỗi hàng của mọi máy nằm đúng một nhóm", () => {
  const rows = decodeTable();
  const placed = groupDecodeRows(rows).flatMap((g) => g.rows.map((r) => r.settingId));
  assert.equal(placed.length, rows.length);
  for (const m of MODELS) {
    for (const row of rows.filter((r) => r.cells[m])) {
      assert.equal(placed.filter((id) => id === row.settingId).length, 1, `${m} ${row.settingId}`);
    }
  }
});

test("thứ tự nhóm và thứ tự trong nhóm đúng như danh sách, bất kể thứ tự đầu vào", () => {
  const all = Object.values(EXPECTED).flat();
  const shuffled = [...all].reverse().map((settingId) => ({ settingId }));
  const out = groupDecodeRows(shuffled);
  assert.deepEqual(out.map((g) => g.key), ["exposure", "af", "color", "display"]);
  for (const g of out) assert.deepEqual(g.rows.map((r) => r.settingId), EXPECTED[g.key]);
});

test("mỗi id chỉ thuộc một nhóm trong DECODE_GROUPS", () => {
  const ids = DECODE_GROUPS.flatMap((g) => [...g.ids]);
  assert.equal(new Set(ids).size, ids.length);
});

test("id lạ vào Khác, đứng cuối, giữ thứ tự đầu vào", () => {
  const out = groupDecodeRows([{ settingId: "zz-unknown" }, { settingId: "wb" }, { settingId: "another-x" }, { settingId: "iso" }]);
  assert.deepEqual(out.map((g) => g.key), ["exposure", "color", "other"]);
  assert.deepEqual(out[2].rows.map((r) => r.settingId), ["zz-unknown", "another-x"]);
});

test("nhóm không có hàng nào thì bị ẩn", () => {
  assert.deepEqual(groupDecodeRows([]), []);
  assert.deepEqual(groupDecodeRows([{ settingId: "wb" }]).map((g) => g.key), ["color"]);
});
