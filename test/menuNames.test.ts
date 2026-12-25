// data/menu-names.json: tên menu Anh–Việt ở /blog/ten-menu và trong ô tìm kiếm.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cameraModels } from "../app/content.ts";
import { list } from "../lib/blog.ts";
import { guideUrls, MENU_NAMES_HREF, menuGroups, menuNames, onlyOn, readingTitles } from "../lib/menuNames.ts";
import { searchIndex } from "../lib/search.ts";
import { buildIndex } from "../lib/searchIndex.ts";

const all = menuNames();
const index = buildIndex();
const top = (q: string, n: number) => searchIndex(index, q).slice(0, n).map((i) => i.href);

test("bản nhỏ: 80 đến 100 mục, id của mục và nhóm không trùng nhau", () => {
  assert.ok(all.length >= 80 && all.length <= 100, String(all.length));
  const ids = [...menuGroups().map((g) => g.id), ...all.map((m) => m.id)];
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]+$/);
  assert.equal(new Set(all.map((m) => m.en.toLowerCase())).size, all.length);
});

test("mỗi mục có tên Anh, tên Việt viết hoa đầu và một lời giải thích ngắn", () => {
  for (const m of all) {
    assert.ok(m.en.trim() === m.en && m.en, m.id);
    assert.equal(m.vi[0], m.vi[0].toUpperCase(), m.id);
    assert.ok(m.what.endsWith(".") && m.what.length <= 130, `${m.id}: ${m.what.length}`);
    assert.doesNotMatch(m.what, /[!—]|\s{2}/, m.id);
  }
});

test("mỗi mục có trang Help Guide của ít nhất một máy, link đúng dạng", () => {
  const ids: string[] = cameraModels.map((c) => c.id);
  for (const m of all) {
    const on = Object.keys(m.guide);
    assert.ok(on.length > 0 && on.every((id) => ids.includes(id)), m.id);
    const urls = guideUrls(m);
    assert.equal(urls.length, on.length, m.id);
    for (const u of urls) assert.match(u, /^https:\/\/helpguide\.sony\.net\/ilc\/(2070|1810|2360)\/v1\/en\/contents\/[\w-]+\.html$/, m.id);
  }
});

test("tên máy chỉ hiện khi mục không có trên cả ba máy", () => {
  const by = (id: string) => onlyOn(all.find((m) => m.id === id)!);
  assert.equal(by("metering-mode"), "");
  assert.equal(by("e-front-curtain-shutter"), "ZV-E10, A6400");
  assert.equal(by("focus-bracket"), "A7C II");
});

test("bài liên quan là bài viết hoặc ghi chú đang có", () => {
  const titles = readingTitles();
  for (const m of all) if (m.href) assert.ok(titles.has(m.href), `${m.id} → ${m.href}`);
  assert.ok(!list().some((a) => `/blog/${a.id}` === MENU_NAMES_HREF));
});

test("gõ tên tiếng Anh trong ô tìm kiếm ra đúng mục", () => {
  // Bài giải thích cùng tên được đứng trước, nhưng mục menu luôn nằm trong năm gợi ý đầu
  for (const m of all) assert.ok(top(m.en, 5).includes(`${MENU_NAMES_HREF}#${m.id}`), `${m.en}: ${top(m.en, 5)}`);
  assert.equal(top("exp comp set", 1)[0], `${MENU_NAMES_HREF}#exp-comp-set`);
  assert.equal(top("auto pwr off temp", 1)[0], `${MENU_NAMES_HREF}#auto-power-off-temp`);
  assert.equal(top("soc van", 1)[0], `${MENU_NAMES_HREF}#zebra-display`);
});
