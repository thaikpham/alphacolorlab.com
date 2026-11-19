// Bốn file thí nghiệm hiển thị ZV-E10 (xem test/fixtures/zve10/display-test/README.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const files = [1, 2, 3, 4].map(
  (n) => new Uint8Array(readFileSync(new URL(`./fixtures/zve10/display-test/CAMPR0${n}P.DAT`, import.meta.url))),
);
const BODY_START = 0x39;
const ALLOWED_HEADER_DIFFS = new Set([0x21, 0x22, 0x23, 0x2e, 0x35]);

test("byte 0x39–0xFFF giống nhau trên bốn file", () => {
  const body = files[0].subarray(BODY_START, 0x1000);
  for (const [i, f] of files.entries()) {
    assert.equal(f.length, files[0].length, `CAMPR0${i + 1}P độ dài`);
    assert.deepEqual(f.subarray(BODY_START, 0x1000), body, `CAMPR0${i + 1}P`);
  }
});

test("header 0x00–0x38 chỉ khác ở 0x21–0x23, 0x2E, 0x35", () => {
  const diffs = new Set<number>();
  for (const f of files.slice(1)) {
    for (let off = 0; off < BODY_START; off++) if (f[off] !== files[0][off]) diffs.add(off);
  }
  for (const off of diffs) {
    assert.ok(ALLOWED_HEADER_DIFFS.has(off), `header khác tại 0x${off.toString(16).toUpperCase()}`);
  }
});
