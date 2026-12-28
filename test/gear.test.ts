import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addGear, hasGear, parseGear, toggleGear, pickModel, EMPTY_BAG, type GearBag } from "../lib/gear.ts";
import { gearCatalog, compatible, nearGear, validIdsByCategory } from "../lib/gearCatalog.ts";
import { cameraModels } from "../app/content.ts";

const accessories = JSON.parse(readFileSync(new URL("../data/accessories.json", import.meta.url), "utf8"));
const gearIds = validIdsByCategory();

test("gear: parseGear handles bad JSON", () => {
  assert.deepEqual(parseGear(null, gearIds), EMPTY_BAG);
  assert.deepEqual(parseGear("not json", gearIds), EMPTY_BAG);
  assert.deepEqual(parseGear('{"invalid"}', gearIds), EMPTY_BAG);
});

test("gear: parseGear drops unknown ids", () => {
  const bag = parseGear(JSON.stringify({ body: ["zv-e10", "unknown-camera"], lens: [], acc: [] }), gearIds);
  assert.equal(bag.body.length, 1);
  assert.ok(bag.body.includes("zv-e10"));
  assert.ok(!bag.body.includes("unknown-camera"));
});

test("gear: parseGear keeps well-formed ids while the catalog is not loaded yet", () => {
  const bag = parseGear(JSON.stringify({ body: ["zv-e10", "unknown-camera"], lens: [], acc: [] }), null);
  assert.deepEqual(bag.body, ["zv-e10", "unknown-camera"]);
});

test("gear: parseGear drops miscategorised ids", () => {
  const catalog = gearCatalog();
  const lensId = catalog.lens[0]?.id;
  if (lensId) {
    const bag = parseGear(JSON.stringify({ body: [lensId], lens: [], acc: [] }), gearIds);
    assert.equal(bag.body.length, 0, "lens id in body should be dropped");
  }
});

test("gear: parseGear deduplicates", () => {
  const bag = parseGear(JSON.stringify({ body: ["zv-e10", "zv-e10", "a6400"], lens: [], acc: [] }), gearIds);
  assert.equal(bag.body.length, 2);
});

test("gear: parseGear keeps any number of items (no slot limit)", () => {
  const ids = gearCatalog().body.map((b) => b.id).slice(0, 10);
  const bag = parseGear(JSON.stringify({ body: ids, lens: [], acc: [] }), gearIds);
  assert.equal(bag.body.length, 10);
});

test("gear: toggleGear adds item", () => {
  const bag = toggleGear(EMPTY_BAG, "body", "zv-e10");
  assert.deepEqual(bag.body, ["zv-e10"]);
});

test("gear: toggleGear removes item", () => {
  const initial = { ...EMPTY_BAG, body: ["zv-e10"] };
  assert.equal(toggleGear(initial, "body", "zv-e10").body.length, 0);
});

test("gear: toggleGear adds past six items", () => {
  const initial = { ...EMPTY_BAG, body: ["zv-e10", "a6400", "a7c", "a6700", "a5100", "a5000"] };
  assert.equal(toggleGear(initial, "body", "a3000").body.length, 7);
});

test("gear: toggleGear maintains immutability", () => {
  const initial = { ...EMPTY_BAG, body: ["zv-e10"] };
  const result = toggleGear(initial, "body", "a6400");
  assert.notEqual(result, initial);
  assert.deepEqual(initial.body, ["zv-e10"]);
});

test("gear: catalog has 20 bodies", () => {
  const cat = gearCatalog();
  assert.equal(cat.body.length, 20);
});

test("gear: catalog has 82 lenses", () => {
  const cat = gearCatalog();
  assert.equal(cat.lens.length, 82);
});

test("gear: catalog flags exactly the cameras with their own guide", () => {
  const guides = gearCatalog().body.filter((b) => b.guide).map((b) => b.id);
  assert.deepEqual(guides.sort(), cameraModels.map((m) => m.slug as string).sort());
});

test("gear: guide cameras are first in body list", () => {
  const cat = gearCatalog();
  assert.ok(cat.body[0].guide);
  assert.ok(cat.body[1].guide);
  assert.ok(cat.body[2].guide);
});

test("gear: compatible returns true for FF lenses on all bodies", () => {
  const cat = gearCatalog();
  const ffLens = cat.lens.find((l) => l.mount === "full-frame");
  const apscBody = cat.body.find((b) => b.group === "aps-c");
  if (ffLens && apscBody) {
    assert.ok(compatible(ffLens, [apscBody]));
  }
});

test("gear: catalog ids are unique across categories", () => {
  const cat = gearCatalog();
  const seen = new Set<string>();
  for (const cat_ of ["body", "lens", "acc"] as const) {
    for (const item of cat[cat_]) {
      assert.ok(!seen.has(item.id), `duplicate id: ${item.id}`);
      seen.add(item.id);
    }
  }
});

test("gear: accessories.json has valid structure", () => {
  assert.ok(Array.isArray(accessories));
  for (const acc of accessories) {
    assert.ok(typeof acc.id === "string", "acc id is string");
    assert.ok(typeof acc.name === "string", "acc name is string");
    assert.ok(typeof acc.code === "string", "acc code is string");
    assert.ok(
      ["audio", "power", "grip", "lighting"].includes(acc.group),
      `invalid acc group: ${acc.group}`
    );
    if (acc.battery) {
      assert.ok(typeof acc.battery === "string", "acc battery is string");
    }
  }
});

const bagOf = (...body: string[]): GearBag => ({ body, lens: [], acc: [] });

test("gear: adding a camera makes it the chosen one when the chosen one is not owned", () => {
  assert.equal(pickModel(bagOf("a7c-ii"), "zve10"), "a7c2");
  assert.equal(pickModel(bagOf("a7-v"), "zve10"), "a7v");
  assert.equal(pickModel(bagOf("zv-e10", "a6400"), "a7c2"), "zve10", "first of several");
});

test("gear: a camera without its own guide opens the closest guide with the same menu", () => {
  assert.equal(pickModel(bagOf("a7-iv"), "zve10"), "a7c2");
  assert.equal(pickModel(bagOf("a7c"), "zve10"), "a6400");
  assert.equal(pickModel(bagOf("rx100-vii"), "zve10"), null, "compact: no guide for that menu");
});

test("gear: the chosen camera stays while it is still in the bag", () => {
  assert.equal(pickModel(bagOf("zv-e10"), "zve10"), null);
  assert.equal(pickModel(bagOf("zv-e10", "a7c-ii"), "zve10", bagOf("zv-e10")), null);
});

test("gear: writing the bag for another reason keeps a hand-picked camera", () => {
  const before = bagOf("zv-e10");
  assert.equal(pickModel({ ...before, lens: ["fe-50mm-f1-8"] }, "a6400", before), null);
});

test("gear: removing the chosen camera falls back to one still owned", () => {
  assert.equal(pickModel(bagOf("a7c-ii"), "zve10", bagOf("zv-e10", "a7c-ii")), "a7c2");
  assert.equal(pickModel(bagOf(), "zve10", bagOf("zv-e10")), null);
});

test("gear: addGear adds a whole kit once and hasGear sees it", () => {
  const kit = [{ cat: "body", id: "a7-v" }, { cat: "lens", id: "l1" }, { cat: "acc", id: "a1" }] as const;
  const bag = addGear(bagOf("a7-v"), [...kit]);
  assert.deepEqual(bag, { body: ["a7-v"], lens: ["l1"], acc: ["a1"] });
  assert.ok(hasGear(bag, [...kit]));
  assert.ok(!hasGear(bagOf("a7-v"), [...kit]));
});

test("gear: findGear matches name or code loosely, unknown products return null", async () => {
  const { findGear, suggestGear } = await import("../lib/gearCatalog.ts");
  assert.equal(findGear("a6400")?.item.id, "a6400");
  assert.equal(findGear("ILCE 6400")?.item.id, "a6400");
  assert.equal(findGear("Canon R6"), null);
  assert.equal(findGear(""), null);
  assert.ok(suggestGear("a7c").some((h) => h.item.id === "a7c-ii"));
  assert.equal(suggestGear("ecm-w2")[0]?.cat, "acc");
});

test("nearGear: typo trims until it finds close matches", () => {
  const hits = nearGear("A7 IVV");
  assert.ok(hits.length > 0 && hits.length <= 3);
  assert.ok(hits.some((h) => /A7 IV/i.test(h.item.name)), hits.map((h) => h.item.name).join(", "));
  assert.deepEqual(nearGear("zz"), []);
});
