/** Gallery: cờ cảnh báo của ảnh nộp và trạng thái mở/đóng nộp bài. */
import { test } from "node:test";
import assert from "node:assert/strict";
import type { GalleryExif } from "../lib/gallery/exif.ts";
import { photoFlags, looksEdited, takenAtMs, submitState } from "../lib/gallery/checks.ts";
import { fitLongEdge } from "../lib/gallery/fit.ts";

const base: GalleryExif = {
  make: "SONY", model: "ZV-E10", lens: null, focalLength: 16, focalLength35: 24, fNumber: 4, exposureTime: 1 / 125, iso: 800,
  exposureBias: 0, flash: 0x19, exposureProgram: 2, whiteBalance: 0, software: "ZV-E10 v2.01", takenAt: "2026-12-05T09:30:00", orientation: 1, width: 6000, height: 4000,
};
const kickOff = { required_model: "ZV-E10", require_flash: true, submit_open_at: "2026-12-05T08:00:00+07:00", submit_close_at: "2026-12-05T17:00:00+07:00" };

test("a clean ZV-E10 flash photo shot during the event has no flags", () => {
  assert.deepEqual(photoFlags(base, kickOff), []);
});

test("each rule raises its own flag", () => {
  assert.deepEqual(photoFlags(null, kickOff), ["no_exif"]);
  assert.deepEqual(photoFlags({ ...base, model: "ILCE-7M4", software: "ILCE-7M4 v3.00" }, kickOff), ["wrong_model"]);
  assert.deepEqual(photoFlags({ ...base, flash: 0x10 }, kickOff), ["no_flash"]);
  assert.deepEqual(photoFlags({ ...base, flash: null }, kickOff), ["no_flash"]);
  assert.deepEqual(photoFlags({ ...base, software: "Adobe Lightroom 9.0 (Android)" }, kickOff), ["edited"]);
  assert.deepEqual(photoFlags({ ...base, takenAt: "2026-12-04T20:00:00" }, kickOff), ["outside_window"]);
});

test("model match ignores case and spaces; no rules means no flags", () => {
  assert.deepEqual(photoFlags({ ...base, model: " zv-e10 ", flash: 0 }, { ...kickOff, require_flash: false }), []);
  assert.deepEqual(photoFlags({ ...base, model: "ILCE-6400", software: "ILCE-6400 v2.00", flash: 0 }, { required_model: null, require_flash: false, submit_open_at: null, submit_close_at: null }), []);
});

test("edited: known editors, or software that is not the camera's own firmware", () => {
  assert.equal(looksEdited(base), false);
  assert.equal(looksEdited({ ...base, software: null }), false);
  assert.equal(looksEdited({ ...base, software: "Snapseed 2.0" }), true);
  assert.equal(looksEdited({ ...base, software: "Some Phone App" }), true);
});

test("taken time without a zone is read as Vietnam time", () => {
  assert.equal(takenAtMs("2026-12-05T09:30:00"), Date.parse("2026-12-05T02:30:00Z"));
  assert.equal(takenAtMs("2026-12-05T09:30:00+09:00"), Date.parse("2026-12-05T00:30:00Z"));
  assert.equal(takenAtMs(null), null);
});

test("submit window: early, open, closed", () => {
  assert.equal(submitState(kickOff, Date.parse("2026-12-05T00:00:00Z")), "early");
  assert.equal(submitState(kickOff, Date.parse("2026-12-05T05:00:00Z")), "open");
  assert.equal(submitState(kickOff, Date.parse("2026-12-05T11:00:00Z")), "closed");
  assert.equal(submitState({ submit_open_at: null, submit_close_at: null }), "open");
});

test("long edge is capped at 1920 and the ratio is kept", () => {
  assert.deepEqual(fitLongEdge(6000, 4000), { width: 1920, height: 1280 });
  assert.deepEqual(fitLongEdge(4000, 6000), { width: 1280, height: 1920 });
  assert.deepEqual(fitLongEdge(6000, 3376), { width: 1920, height: 1080 });
  assert.deepEqual(fitLongEdge(1200, 800), { width: 1200, height: 800 });
});
