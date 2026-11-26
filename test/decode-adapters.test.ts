import { test } from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { adaptersFor, ZVE_DRO_CODES } from "../lib/decode/adapters.ts";
import { getCatalog } from "../lib/decode/catalog.ts";
import { buildSet, decodeDat } from "../lib/zve10/dat.ts";
import type { DecodeModel } from "../lib/decode/types.ts";

const load = (path: string) => new Uint8Array(readFileSync(path));
const MODELS: DecodeModel[] = ["zve10", "a6400", "a7c2"];

// Cài đặt trong danh mục ZV-E10 → trường tương ứng của decodeDat
const ZVE_FIELD: Record<string, string> = {
  focusMode: "focus",
  focusArea: "focusArea",
  metering: "metering",
  facePriority: "facePriority",
  softSkin: "softSkin",
  autoReview: "autoReview",
  "flash-mode": "flashMode",
  "exp-comp-set": "expCompSet",
  "awb-priority": "awbPriority",
  "pre-af": "preAF",
  "steady-shot": "steadyShot",
  "e-front-curtain": "eFrontCurtain",
  "live-view-display": "liveView",
};

test("adaptersFor: đầu là mọi cài đặt của danh mục theo thứ tự danh mục (inCatalog); sau đó chỉ là cài đặt chỉ có trong codec", () => {
  for (const m of MODELS) {
    const ids = getCatalog()[m].settings.map((s) => s.id);
    const all = adaptersFor(m);
    assert.deepStrictEqual(all.slice(0, ids.length).map((a) => a.settingId), ids, m);
    assert.ok(all.slice(0, ids.length).every((a) => a.inCatalog), `${m} prefix inCatalog`);
    const tail = all.slice(ids.length);
    assert.ok(tail.every((a) => !a.inCatalog && !ids.includes(a.settingId)), `${m} tail`);
    assert.strictEqual(new Set(all.map((a) => a.settingId)).size, all.length, `${m} trùng id`);
  }
});

test("read không ném lỗi trên file rác và trả null", () => {
  const junk = new Uint8Array(4608);
  for (const m of MODELS) {
    for (const a of adaptersFor(m)) assert.strictEqual(a.read(junk), null, `${m}/${a.settingId}`);
  }
});

test("ZV-E10: adapter khớp từng trường decodeDat trên file máy thật (PAL)", () => {
  const catalog = getCatalog().zve10.settings;
  for (const f of ["CAMPR01P", "CAMPR04P"]) {
    const bytes = load(`test/fixtures/zve10/${f}.DAT`);
    const d = decodeDat(bytes) as unknown as Record<string, string | null>;
    for (const a of adaptersFor("zve10")) {
      if (!a.located) {
        assert.strictEqual(a.read(bytes), null, `${f} ${a.settingId} chưa định vị`);
        continue;
      }
      const field = ZVE_FIELD[a.settingId];
      if (!field) continue;
      const got = a.read(bytes);
      assert.ok(got, `${f} ${a.settingId} không đọc được`);
      const raw = d[field];
      const inCatalog = catalog.find((s) => s.id === a.settingId)!.values.some((v) => v.id === raw);
      assert.strictEqual(got.valueId, inCatalog ? raw : null, `${f} ${a.settingId}`);
    }
  }
});

test("ZV-E10: file NTSC 05N/06N không qua được parseDat nên adapter trả null (như bước bỏ ô cũ)", () => {
  for (const f of ["CAMPR05N", "CAMPR06N"]) {
    const bytes = load(`test/fixtures/zve10/${f}.DAT`);
    for (const a of adaptersFor("zve10")) assert.strictEqual(a.read(bytes), null, `${f} ${a.settingId}`);
  }
});

test("ZV-E10 adapter trả null với file α6400 (sai model)", () => {
  const bytes = load("test/fixtures/a6400/dot1/CAMPR01P.DAT");
  for (const a of adaptersFor("zve10")) assert.strictEqual(a.read(bytes), null, a.settingId);
});

test("α6400: adapter đọc được 4 file máy thật; WB thô là 14 (C.Temp) hoặc 1 (AWB)", () => {
  for (const n of ["CAMPR01P", "CAMPR02P", "CAMPR03P", "CAMPR04P"]) {
    const bytes = load(`test/fixtures/a6400/dot1/${n}.DAT`);
    for (const a of adaptersFor("a6400")) {
      if (!a.located) continue;
      assert.ok(a.read(bytes), `${n} ${a.settingId}`);
    }
    const wb = adaptersFor("a6400").find((a) => a.settingId === "wb")!.read(bytes);
    assert.ok(wb && [14, 1].includes(wb.raw as number), `${n} wb raw ${wb?.raw}`);
  }
});

// Khẩu độ và tốc độ A7C II chưa có mã (pending: APEX lệch theo ống kính), nên không kiểm tra codeOf
const A7C2_NO_CODE_YET = new Set(["aperture", "shutter"]);

test("A7C II: CAMPR01P và 02P đọc được; codeOf có mã cho mọi valueId đã đọc", () => {
  for (const n of ["CAMPR01P", "CAMPR02P"]) {
    const bytes = load(`test/fixtures/a7c2/${n}.DAT`);
    for (const a of adaptersFor("a7c2")) {
      if (!a.located) continue;
      const r = a.read(bytes);
      assert.ok(r, `${n} ${a.settingId}`);
      if (r.valueId !== null && !A7C2_NO_CODE_YET.has(a.settingId)) assert.notStrictEqual(a.codeOf(r.valueId), null, `${n} ${a.settingId} ${r.valueId}`);
    }
  }
});

test("ZV-E10: PP1 đọc đúng từ file máy thật (enum Gamma/Detail B&W; số Độ bão hoà và Mức đen có dấu như decodeDat)", () => {
  const byId = new Map(adaptersFor("zve10").map((a) => [a.settingId, a] as const));
  const signed8 = (r: number) => (r >= 128 ? r - 256 : r);
  for (const f of ["CAMPR01P", "CAMPR04P"]) {
    const bytes = load(`test/fixtures/zve10/${f}.DAT`);
    const pp1 = (decodeDat(bytes) as unknown as { pp1: Record<string, string | number> }).pp1;
    assert.strictEqual(byId.get("ppGamma")!.read(bytes)?.valueId, pp1.gamma, `${f} ppGamma`);
    assert.strictEqual(byId.get("ppDetailBw")!.read(bytes)?.valueId, pp1.detail_bw, `${f} ppDetailBw`);
    assert.strictEqual(byId.get("ppSaturation")!.read(bytes)?.raw, pp1.saturation, `${f} ppSaturation`);
    assert.strictEqual(signed8(byId.get("ppBlackLevel")!.read(bytes)?.raw as number), pp1.black_level, `${f} ppBlackLevel`);
  }
});

test("A7C II: PP1 đọc đúng từ file máy thật (enum Gamma/Detail B&W; số Điểm Knee là phần trăm nhân 100)", () => {
  const byId = new Map(adaptersFor("a7c2").map((a) => [a.settingId, a] as const));
  for (const n of ["CAMPR01P", "CAMPR02P"]) {
    const bytes = load(`test/fixtures/a7c2/${n}.DAT`);
    assert.strictEqual(byId.get("ppGamma")!.read(bytes)?.valueId, "Movie", `${n} ppGamma`);
    assert.strictEqual(byId.get("ppDetailBw")!.read(bytes)?.valueId, "Type3", `${n} ppDetailBw`);
    assert.strictEqual(byId.get("ppKneePoint")!.read(bytes)?.raw, 9500, `${n} ppKneePoint`);
  }
});

test("ZV-E10: buildSet rồi đọc lại bằng adapter ra đúng giá trị đã chọn (header từ public/dat)", () => {
  const sys = "pal";
  const headers = [1, 2, 3, 4].map((i) => load(`public/dat/zve10-${sys}-m${i}.dat`));
  const base = load(`public/dat/zve10-base-${sys}.dat`);
  const settings = [{ metering: "multi" }, { softSkin: "mid" }, { autoReview: "off" }, { preAF: "on" }] as any;
  const built = buildSet(base, settings, undefined, undefined, headers);
  const want = [
    ["metering", "multi"],
    ["softSkin", "mid"],
    ["autoReview", "off"],
    ["pre-af", "on"],
  ] as const;
  const adapters = new Map(adaptersFor("zve10").map((a) => [a.settingId, a] as const));
  built.forEach((f, i) => {
    const [id, value] = want[i];
    assert.strictEqual(adapters.get(id)!.read(f.data)?.valueId, value, `ô ${i + 1} ${id}`);
  });
});

const PLAN1 = "test/fixtures/rounds/zve10/plan_zve10_1";

const PLAN2 = "test/fixtures/rounds/zve10/plan_zve10_2";

test("ZV-E10 dro: owns 4 byte 0x203/0x205/0x209/0x20B; plan_zve10_1 M3 đọc 2/0/1/0 chưa có nhãn (valueId null), M4 đọc hdrauto", () => {
  const dro = adaptersFor("zve10").find((a) => a.settingId === "dro")!;
  assert.ok(dro.located);
  assert.deepStrictEqual(dro.owns, [0x203, 0x205, 0x209, 0x20b]);
  assert.deepStrictEqual(dro.read(load(`${PLAN1}/CAMPR03P.DAT`)), { valueId: null, raw: "2/0/1/0" });
  assert.deepStrictEqual(dro.read(load(`${PLAN1}/CAMPR04P.DAT`)), { valueId: "hdrauto", raw: "0/1/1/1" });
});

test("ZV-E10 dro: ZVE_DRO_CODES và codeOf; off = 0/0/0/0; file NTSC dot6 đọc 0/0/1/0 (dro-auto)", () => {
  assert.deepStrictEqual(ZVE_DRO_CODES, { off: "0/0/0/0", "dro-auto": "0/0/1/0", hdrauto: "0/1/1/1" });
  const dro = adaptersFor("zve10").find((a) => a.settingId === "dro")!;
  assert.strictEqual(dro.codeOf("off"), "0/0/0/0");
  assert.strictEqual(dro.codeOf("dro-auto"), "0/0/1/0");
  assert.strictEqual(dro.codeOf("hdrauto"), "0/1/1/1");
  assert.deepStrictEqual(dro.read(load("test/fixtures/dot6/CAMPR01N.DAT")), { valueId: "dro-auto", raw: "0/0/1/0" });
});

test("ZV-E10 plan_zve10_2: dro, isoMax, isoMin và wb đọc đúng giá trị từng ô (M1–M4)", () => {
  const adapters = adaptersFor("zve10");
  const expected: [string, string, string | null][] = [
    ["CAMPR01P.DAT", "dro", "off"],
    ["CAMPR01P.DAT", "isoMax", "1600"],
    ["CAMPR01P.DAT", "wb", "fluorescent-1"],
    ["CAMPR02P.DAT", "dro", "off"],
    ["CAMPR02P.DAT", "isoMax", "6400"],
    ["CAMPR02P.DAT", "wb", "incandescent"],
    ["CAMPR03P.DAT", "dro", "dro-auto"],
    ["CAMPR03P.DAT", "isoMax", "3200"],
    ["CAMPR03P.DAT", "wb", "fluorescent-4"],
    ["CAMPR04P.DAT", "dro", "dro-auto"],
    ["CAMPR04P.DAT", "isoMin", "200"],
    ["CAMPR04P.DAT", "wb", "underwater"],
  ];
  for (const [file, id, value] of expected) {
    assert.strictEqual(adapters.find((a) => a.settingId === id)!.read(load(`${PLAN2}/${file}`))?.valueId, value, `${file} ${id}`);
  }
});

test("dro chỉ định vị ở ZV-E10: α6400 vẫn chưa định vị", () => {
  assert.ok(!adaptersFor("a6400").find((a) => a.settingId === "dro")?.located);
});
