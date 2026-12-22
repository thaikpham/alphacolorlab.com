/** Đọc EXIF từ JPEG dựng tay (cả hai thứ tự byte), file không EXIF, file hỏng, và định dạng thông số. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readExif, flashFired, formatExposure, formatAperture, formatBias } from "../lib/exif.ts";

type Entry = [tag: number, type: number, value: string | number | [number, number]];

/** Dựng JPEG tối thiểu: SOI, APP1 Exif (IFD0 + Exif IFD), SOS giả, EOI. */
function jpeg(ifd0: Entry[], exif: Entry[], little = true): Uint8Array {
  const bytes: number[] = [];
  const u16 = (v: number) => (little ? [v & 255, v >> 8] : [v >> 8, v & 255]);
  const u32 = (v: number) => {
    const b = [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    return little ? b : b.reverse();
  };
  const encode = (type: number, value: Entry[2]): number[] => {
    if (type === 2) return [...new TextEncoder().encode(String(value)), 0];
    if (type === 3) return u16(value as number);
    if (type === 4) return u32(value as number);
    const [n, d] = value as [number, number];
    return [...u32(n >>> 0), ...u32(d >>> 0)];
  };
  const size = (es: Entry[]) => 2 + es.length * 12 + 4;
  // Bố cục TIFF: header 8 byte, IFD0, Exif IFD, rồi vùng dữ liệu
  const ifd0All: Entry[] = [...ifd0, [0x8769, 4, 0]];
  const ifd0Off = 8;
  const exifOff = ifd0Off + size(ifd0All);
  const dataOff = exifOff + size(exif);
  const data: number[] = [];
  const table = (es: Entry[]) => {
    const out: number[] = [...u16(es.length)];
    for (const [tag, type, value] of es) {
      const v = tag === 0x8769 ? u32(exifOff) : encode(type, value);
      const count = type === 2 ? v.length : type === 5 || type === 10 ? v.length / 8 : 1;
      out.push(...u16(tag), ...u16(type), ...u32(count));
      if (v.length <= 4) out.push(...v, ...Array(4 - v.length).fill(0));
      else {
        out.push(...u32(dataOff + data.length));
        data.push(...v);
      }
    }
    out.push(...u32(0));
    return out;
  };
  const t0 = table(ifd0All);
  const t1 = table(exif);
  const tiff = [...(little ? [0x49, 0x49] : [0x4d, 0x4d]), ...u16(42), ...u32(ifd0Off), ...t0, ...t1, ...data];
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const len = app1.length + 2;
  bytes.push(0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xe1, len >> 8, len & 255, ...app1, 0xff, 0xda, 0, 2, 0xff, 0xd9);
  return new Uint8Array(bytes);
}

const zve10 = (flash: number, little = true) =>
  jpeg(
    [
      [0x010f, 2, "SONY"],
      [0x0110, 2, "ZV-E10"],
    ],
    [
      [0x829a, 5, [1, 125]],
      [0x829d, 5, [40, 10]],
      [0x8827, 3, 800],
      [0x9204, 10, [-1, 3]],
      [0x9207, 3, 5],
      [0x9209, 3, flash],
      [0x920a, 5, [160, 10]],
      [0xa405, 3, 24],
      [0xa434, 2, "E PZ 16-50mm F3.5-5.6 OSS"],
    ],
    little,
  );

test("reads a ZV-E10 style EXIF block, little endian", () => {
  const e = readExif(zve10(0x19));
  assert.ok(e);
  assert.equal(e.make, "SONY");
  assert.equal(e.model, "ZV-E10");
  assert.equal(e.lens, "E PZ 16-50mm F3.5-5.6 OSS");
  assert.equal(e.exposureTime, 1 / 125);
  assert.equal(e.fNumber, 4);
  assert.equal(e.iso, 800);
  assert.equal(e.focalLength, 16);
  assert.equal(e.focalLength35, 24);
  assert.ok(Math.abs((e.exposureBias ?? 0) + 1 / 3) < 1e-9);
  assert.equal(e.meteringMode, 5);
  assert.equal(flashFired(e), true);
});

test("big endian files read the same", () => {
  assert.deepEqual(readExif(zve10(0x10, false)), readExif(zve10(0x10, true)));
});

test("flash bit 0 decides whether the flash fired", () => {
  assert.equal(flashFired(readExif(zve10(0x10))), false); // tắt cưỡng bức
  assert.equal(flashFired(readExif(zve10(0x0f))), true);
  assert.equal(flashFired(null), null);
});

test("no EXIF, not a JPEG, truncated: null without throwing", () => {
  assert.equal(readExif(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0, 2, 0xff, 0xd9])), null);
  assert.equal(readExif(new TextEncoder().encode("not an image")), null);
  const full = zve10(1);
  for (const cut of [10, 20, 40, 80, full.length - 30]) {
    assert.doesNotThrow(() => readExif(full.slice(0, cut)));
  }
});

test("reads an ARW style file: a TIFF header at byte 0", () => {
  const full = zve10(1);
  const tiff = full.slice(18, full.length - 6); // bỏ SOI, APP0, đầu APP1 và chữ Exif
  assert.deepEqual([tiff[0], tiff[1]], [0x49, 0x49]);
  assert.deepEqual(readExif(tiff), readExif(full));
});

test("formats exposure values the way the camera shows them", () => {
  assert.equal(formatExposure(1 / 125), "1/125");
  assert.equal(formatExposure(1 / 4000), "1/4000");
  assert.equal(formatExposure(0.5), "0.5″");
  assert.equal(formatExposure(2), "2″");
  assert.equal(formatAperture(4), "f/4");
  assert.equal(formatAperture(5.6), "f/5.6");
  assert.equal(formatBias(0), "±0 EV");
  assert.equal(formatBias(-1 / 3), "−0.3 EV");
  assert.equal(formatBias(0.7), "+0.7 EV");
});
