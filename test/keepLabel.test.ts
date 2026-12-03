// Nhãn Giữ trong ô: "Mặc định" phải lấy từ file nền PAL/NTSC, và mọi giá trị trong danh sách đều có chữ hiện.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keepLabel, mapLabel } from "../lib/keepLabel.ts";
import { apertureLabel, keepCopy, valueLabels } from "../app/content.ts";
import { loadBaseDefaults } from "../lib/zve10/baseDefaults.ts";
import {
  AUTO_REVIEW,
  AWB_PRIORITIES,
  EXP_COMP_SETS,
  FACE_PRIORITY,
  FLASH_MODES,
  FOCUS_AREAS,
  LIVE_VIEW,
  METERING_MODES,
  PRE_AF,
  SOFT_SKIN,
  STEADY_SHOT,
  E_FRONT_CURTAIN,
} from "../lib/zve10/dat.ts";

test("keepLabel: cùng giá trị ở PAL và NTSC hiện một nhãn", () => {
  const label = keepLabel({ pal: "M", ntsc: "M" }, (v) => v, keepCopy.mode);
  assert.equal(label, "Mặc định (M)");
});

test("keepLabel: PAL khác NTSC hiện cả hai, PAL đứng trước", () => {
  const label = keepLabel({ pal: "4.5", ntsc: "8" }, apertureLabel, keepCopy.value);
  assert.equal(label, "Mặc định: F4.5 (NTSC: F8)");
});

test("keepLabel: trường file nền không giải mã được hiện chưa rõ giá trị", () => {
  const label = keepLabel({ pal: null, ntsc: null }, mapLabel(valueLabels.focusArea), keepCopy.value);
  assert.equal(label, "Mặc định (chưa rõ giá trị)");
});

test("keepLabel: không có file nền thì chỉ hiện Mặc định", () => {
  assert.equal(keepLabel(undefined, (v) => v, keepCopy.value), "Mặc định");
});

test("keepLabel: nhãn Picture Profile của recipe", () => {
  const label = keepLabel(
    { pal: "off", ntsc: "on" },
    mapLabel(valueLabels.ppOn),
    keepCopy.value,
  );
  assert.equal(label, "Mặc định: Tắt Picture Profile (NTSC: PP của file nền)");
});

test("loadBaseDefaults: đọc đúng khẩu độ PAL và NTSC từ file nền", async () => {
  const base = await loadBaseDefaults();
  assert.equal(base.pal.aperture, "4.5");
  assert.equal(base.ntsc.aperture, "8");
});

test("loadBaseDefaults: focusArea không giải mã được nên nhãn là chưa rõ giá trị", async () => {
  const base = await loadBaseDefaults();
  const label = keepLabel(
    { pal: base.pal.focusArea, ntsc: base.ntsc.focusArea },
    mapLabel(valueLabels.focusArea),
    keepCopy.value,
  );
  assert.equal(label, "Mặc định (chưa rõ giá trị)");
});

test("valueLabels: mỗi giá trị trong danh sách ZV-E10 đều có chữ hiện", () => {
  const lists: [string, readonly string[], Record<string, string>][] = [
    ["metering", METERING_MODES, valueLabels.metering],
    ["expCompSet", EXP_COMP_SETS, valueLabels.expCompSet],
    ["flashMode", FLASH_MODES, valueLabels.flashMode],
    ["focusArea", FOCUS_AREAS, valueLabels.focusArea],
    ["facePriority", FACE_PRIORITY, valueLabels.facePriority],
    ["preAF", PRE_AF, valueLabels.preAF],
    ["awbPriority", AWB_PRIORITIES, valueLabels.awbPriority],
    ["softSkin", SOFT_SKIN, valueLabels.softSkin],
    ["autoReview", AUTO_REVIEW, valueLabels.autoReview],
    ["steadyShot", STEADY_SHOT, valueLabels.steadyShot],
    ["eFrontCurtain", E_FRONT_CURTAIN, valueLabels.eFrontCurtain],
    ["liveView", LIVE_VIEW, valueLabels.liveView],
  ];
  for (const [field, values, labels] of lists) {
    for (const v of values) {
      assert.ok(labels[v], `${field}: thiếu chữ hiện cho "${v}"`);
    }
  }
});
