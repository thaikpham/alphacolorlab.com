import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { cameraModels, datModels, sonyBodies } from "../app/content.ts";
import { menuHref, modelOf, standIn } from "../lib/bodies.ts";
import { modelBoot } from "../lib/modelBoot.ts";

const products = JSON.parse(readFileSync("data/products.json", "utf8")) as { slug: string; code: string; name: string }[];
const variants = (JSON.parse(readFileSync("data/articles.json", "utf8")) as { id: string; variants?: { id: string; models: string[] }[] }[]).find((a) => a.id === "menu-may-anh-toi-uu-nguoi-moi")!.variants!;

test("every Sony body matches its Product Wiki record", () => {
  for (const b of sonyBodies) assert.equal(products.find((p) => p.slug === b.slug)?.code, b.code, b.slug);
  for (const m of cameraModels) assert.equal(sonyBodies.find((b) => b.id === m.id)?.slug, m.slug, m.id);
});

test("every Sony body opens a guide for its own menu system", () => {
  for (const b of sonyBodies) {
    assert.ok(Boolean(b.id) !== Boolean(b.like), `${b.slug}: id or like, not both`);
    const model = cameraModels.find((m) => m.id === modelOf(b.slug))!;
    assert.equal(model.menu, b.menu, b.slug);
    const variant = new URL(menuHref(b.slug)!, "https://x").searchParams.get("menu");
    assert.ok(variants.find((v) => v.id === variant)?.models.includes(model.id), `${b.slug} → ${variant}`);
    assert.equal(standIn(b.slug), b.like ? model.name : null);
  }
  assert.equal(modelOf("rx100-vii"), null);
  assert.equal(menuHref("fx3"), null);
});

test("the decode tools keep to the three bodies with a file reader", () => {
  assert.deepEqual(datModels.map((m) => m.id), ["zve10", "a6400", "a7c2"]);
});

test("each guided camera hides the blocks meant for the others", () => {
  const css = readFileSync("app/globals.css", "utf8");
  for (const m of cameraModels) assert.ok(css.includes(`html[data-model="${m.id}"] [data-model-only]:not([data-model-only~="${m.id}"])`), m.id);
});

/** Chạy script của layout với một localStorage giả. */
function boot(store: Record<string, string>) {
  const dataset: Record<string, string> = {};
  const localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } };
  vm.runInNewContext(modelBoot, { localStorage, document: { documentElement: { dataset } } });
  return dataset.model;
}

test("boot script: chosen camera, then the bag, then ZV-E10", () => {
  assert.equal(boot({}), "zve10");
  for (const m of cameraModels) assert.equal(boot({ "camera-model": m.id }), m.id);
  assert.equal(boot({ "camera-model": "a7v", "gear-bag": '{"body":["a7c-ii"]}' }), "a7v");
  const store: Record<string, string> = { "gear-bag": '{"body":["rx100-vii","a7-iv"],"lens":[]}' };
  assert.equal(boot(store), "a7c2");
  assert.equal(store["camera-model"], "a7c2", "saved so useModel reads the same");
});

test("boot script survives bad storage", () => {
  for (const bag of ["", "null", "[]", '{"body":"x"}', '{"body":["constructor"]}', "{"]) assert.equal(boot({ "camera-model": "a5000", "gear-bag": bag }), "zve10", bag);
});
