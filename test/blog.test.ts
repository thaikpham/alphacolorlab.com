import { test } from "node:test";
import assert from "node:assert";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { allBlocks } from "../lib/blog.ts";

const projectRoot = process.cwd();
const rules = JSON.parse(readFileSync(join(projectRoot, "data/article-rules.json"), "utf-8"));

test("Blog", async (t) => {
  await t.test("should have at least 27 articles with unique ids and no standalone posts (both became articles 2026-11-10)", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const knowledge = JSON.parse(readFileSync(join(projectRoot, "data/knowledge.json"), "utf-8"));
    const posts = knowledge.filter((k: any) => k.group === "post");

    assert.ok(articles.length >= 27, `Should have at least 27 articles, found ${articles.length}`);
    assert.strictEqual(new Set(articles.map((a: any) => a.id)).size, articles.length, "Article ids should be unique");
    assert.strictEqual(posts.length, 0, "Should have no posts");
  });

  await t.test("should have valid block types", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const validBlockTypes = new Set<string>(rules.blockTypes);
    const invalidBlocks: string[] = [];

    for (const article of articles) {
      for (const block of allBlocks(article)) {
        if (!validBlockTypes.has(block.t)) {
          invalidBlocks.push(`${article.id}: block type "${block.t}"`);
        }
      }
    }
    assert.deepStrictEqual(invalidBlocks, [], `Found invalid block types: ${invalidBlocks.join(", ")}`);
  });

  await t.test("should have figures with existing files and positive dimensions", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const missingFiles: string[] = [];

    for (const article of articles) {
      for (const block of allBlocks(article)) {
        if (block.t === "figure") {
          if (!block.width || block.width <= 0 || !block.height || block.height <= 0) {
            missingFiles.push(`${article.id}: figure has invalid dimensions ${block.width}x${block.height}`);
          }
          const filePath = join(projectRoot, "public", block.src.replace(/^\//, ""));
          if (!existsSync(filePath)) {
            missingFiles.push(`${article.id}: figure file not found: ${block.src}`);
          }
        }
      }
    }
    assert.deepStrictEqual(missingFiles, [], `Found missing or invalid figures: ${missingFiles.join(", ")}`);
  });

  await t.test("should have valid related article/knowledge ids", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const knowledge = JSON.parse(readFileSync(join(projectRoot, "data/knowledge.json"), "utf-8"));

    const knowledgeSlugs = new Set((knowledge as Array<{ slug: string }>).map((k) => k.slug));
    const articleIds = new Set((articles as Array<{ id: string }>).map((a) => a.id));
    const missingRefs: string[] = [];

    for (const article of articles) {
      for (const rel of article.meta?.related || []) {
        if (rel.kind === "article" && !articleIds.has(rel.id)) {
          missingRefs.push(`${article.id}: unknown article id "${rel.id}"`);
        } else if (rel.kind === "knowledge" && !knowledgeSlugs.has(rel.id)) {
          missingRefs.push(`${article.id}: unknown knowledge id "${rel.id}"`);
        }
      }
    }
    assert.deepStrictEqual(missingRefs, [], `Found invalid references: ${missingRefs.join(", ")}`);
  });

  await t.test("should have valid topic and level values", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const validTopics = new Set<string>(rules.topics);
    const validLevels = new Set<string>(rules.levels);
    const invalid: string[] = [];

    for (const article of articles) {
      if (!validTopics.has(article.topic)) {
        invalid.push(`${article.id}: invalid topic "${article.topic}"`);
      }
      if (!validLevels.has(article.level)) {
        invalid.push(`${article.id}: invalid level "${article.level}"`);
      }
    }
    assert.deepStrictEqual(invalid, [], `Found invalid topic/level: ${invalid.join(", ")}`);
  });

  await t.test("should cite a Sony Help Guide (2070, 1810 or 2360) in every article", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const sourcePattern = new RegExp(rules.requiredSourcePattern);
    const missing = (articles as Array<{ id: string; meta: { sources: Array<{ url: string }> } }>)
      .filter((a) => !a.meta.sources.some((s) => sourcePattern.test(s.url)))
      .map((a) => a.id);
    assert.deepStrictEqual(missing, []);
  });

  await t.test("should give menu blocks a Legacy Menu path, and Vietnamese tab names in oldVi", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const bad: string[] = [];
    const oldPrefix = new RegExp(rules.menuPrefixes.old);
    const oldViPrefix = new RegExp(rules.menuPrefixes.oldVi);
    const englishTab = new RegExp(rules.menuPrefixes.englishTabs);
    for (const article of articles) {
      for (const block of allBlocks(article)) {
        if (block.t !== "menu") continue;
        if (!oldPrefix.test(block.old)) bad.push(`${article.id}: old "${block.old}"`);
        if (block.oldVi !== undefined && !oldViPrefix.test(block.oldVi)) bad.push(`${article.id}: oldVi "${block.oldVi}"`);
        if (block.oldVi !== undefined && englishTab.test(block.oldVi)) bad.push(`${article.id}: English tab in oldVi "${block.oldVi}"`);
      }
    }
    assert.deepStrictEqual(bad, []);
  });

  await t.test("should have valid categories for articles", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const validCategories = new Set<string>(rules.categories);
    const invalid: string[] = [];

    for (const article of articles) {
      const cat = article.category || "ky-thuat";
      if (!validCategories.has(cat)) {
        invalid.push(`${article.id}: invalid category "${cat}"`);
      }
    }
    assert.deepStrictEqual(invalid, []);
  });

  await t.test("should have merged notes point to existing articles", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const knowledge = JSON.parse(readFileSync(join(projectRoot, "data/knowledge.json"), "utf-8"));

    const articleIds = new Set((articles as Array<{ id: string }>).map((a) => a.id));
    const merged = knowledge.filter((k: any) => k.group === "merged");
    const invalid: string[] = [];

    for (const note of merged) {
      if (!articleIds.has(note.mergedInto)) {
        invalid.push(`${note.slug}: mergedInto "${note.mergedInto}" is not an existing article`);
      }
    }
    assert.deepStrictEqual(invalid, []);
  });

  await t.test("should not have post slugs colliding with article ids", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const knowledge = JSON.parse(readFileSync(join(projectRoot, "data/knowledge.json"), "utf-8"));

    const articleIds = new Set((articles as Array<{ id: string }>).map((a) => a.id));
    const posts = knowledge.filter((k: any) => k.group === "post");
    const collisions: string[] = [];

    for (const post of posts) {
      if (articleIds.has(post.slug)) {
        collisions.push(`${post.slug}: post slug collides with article id`);
      }
    }
    assert.deepStrictEqual(collisions, []);
  });

  await t.test("should have learning-path steps pointing to existing articles, posts or knowledge", () => {
    const articles = JSON.parse(readFileSync(join(projectRoot, "data/articles.json"), "utf-8"));
    const knowledge = JSON.parse(readFileSync(join(projectRoot, "data/knowledge.json"), "utf-8"));
    const learningPaths = JSON.parse(readFileSync(join(projectRoot, "data/learning-paths.json"), "utf-8"));

    const articleIds = new Set((articles as Array<{ id: string }>).map((a) => a.id));
    const knowledgeSlugs = new Set((knowledge as Array<{ slug: string }>).map((k) => k.slug));

    const invalid: string[] = [];

    for (const path of learningPaths) {
      for (const step of [...path.steps, ...(path.more ?? [])]) {
        if (step.kind === "blog" && !articleIds.has(step.id)) {
          invalid.push(`${path.slug}: step id "${step.id}" is not an existing article`);
        }
        if (step.kind === "knowledge" && !knowledgeSlugs.has(step.slug)) {
          invalid.push(`${path.slug}: step slug "${step.slug}" is not an existing knowledge note`);
        }
      }
    }
    assert.deepStrictEqual(invalid, []);
  });

  await t.test("publishedLearningPaths bỏ bản nháp; pathSteps cho đủ bước, không lặp đường dẫn", async () => {
    const { learningPaths, publishedLearningPaths, pathSteps } = await import("../lib/blog.ts");
    assert.deepStrictEqual(publishedLearningPaths(), learningPaths().filter((p) => !p.draft));
    assert.ok(publishedLearningPaths().length > 0, "không còn lộ trình nào hiện trên web");
    for (const p of learningPaths()) {
      const hrefs = pathSteps(p).map((s) => s.href);
      assert.strictEqual(hrefs.length, p.steps.length);
      assert.strictEqual(new Set(hrefs).size, hrefs.length, `${p.slug}: hai bước cùng một bài`);
    }
  });

  await t.test("giáo trình: mọi bài viết và mọi ghi chú kiến thức nằm ở đúng một chặng", async () => {
    const { course, list, posts } = await import("../lib/blog.ts");
    const { knowledge, entryHref } = await import("../lib/wiki.ts");
    const hrefs = course().flatMap((c) => [...c.lessons, ...c.more, ...c.terms].map((l) => l.href));
    const expected = [
      ...list().map((a) => `/blog/${a.id}`),
      ...posts().map((p) => `/blog/${p.slug}`),
      ...knowledge().filter((n) => n.home === "knowledge").map((n) => entryHref(n.slug)),
    ];
    const seen = new Map<string, number>();
    for (const h of hrefs) seen.set(h, (seen.get(h) ?? 0) + 1);
    assert.deepStrictEqual([...seen].filter(([, n]) => n > 1), [], "mục nằm ở hai chỗ");
    assert.deepStrictEqual(expected.filter((h) => !seen.has(h)), [], "mục chưa thuộc chặng nào");
    assert.deepStrictEqual(hrefs.filter((h) => !expected.includes(h)), [], "mục lạ");
  });

  await t.test("giáo trình: 9 chặng đánh số liên tục, chặng nào cũng có ba mục tiêu, bài chính và mỗi bài chính có lý do", async () => {
    const { course } = await import("../lib/blog.ts");
    const chapters = course();
    assert.strictEqual(chapters.length, 9);
    chapters.forEach((c, i) => {
      assert.strictEqual(c.n, i + 1);
      assert.strictEqual(c.href, `/blog/lo-trinh/${c.slug}`);
      assert.ok(c.lessons.length > 0, c.slug);
      assert.strictEqual(new Set(c.goals).size, 3, `${c.slug}: cần đúng ba mục tiêu`);
      for (const l of c.lessons) assert.ok(l.reason, `${c.slug}: ${l.href} thiếu lý do`);
      for (const l of c.terms) assert.ok(l.note, `${c.slug}: ${l.href} ở Thuật ngữ nhưng không phải ghi chú`);
    });
    assert.strictEqual(chapters[0].lessons[0].href, "/blog/kien-thuc/he-menu-legacy-va-new-gen", "người mới bắt đầu từ hệ menu");
  });

  await t.test("giáo trình: bài cần biết trước luôn đứng trước; đọc thêm chỉ cần kiến thức của chặng đó hoặc chặng trước", async () => {
    const { course, list, prerequisitesOf } = await import("../lib/blog.ts");
    const needs = new Map(list().map((a) => [`/blog/${a.id}`, prerequisitesOf(a)]));
    const seen = new Set<string>();
    const bad: string[] = [];
    for (const c of course()) {
      for (const l of c.lessons) {
        for (const p of needs.get(l.href) ?? []) if (!seen.has(p.href)) bad.push(`${c.slug}: ${l.href} cần ${p.href}`);
        seen.add(l.href);
      }
      for (const l of c.more) for (const p of needs.get(l.href) ?? []) if (!seen.has(p.href)) bad.push(`${c.slug} (đọc thêm): ${l.href} cần ${p.href}`);
    }
    assert.deepStrictEqual(bad, [], "kiến thức cần biết trước phải là bài chính đã học qua");
  });

  await t.test("giáo trình: bài cấp chuyên nghiệp chỉ nằm ở chặng cuối; lead và mục tiêu theo luật câu chữ", async () => {
    const { byId, learningPaths } = await import("../lib/blog.ts");
    const paths = learningPaths();
    const pro = paths.slice(0, -1).flatMap((p) => [...p.steps, ...(p.more ?? [])]).filter((s) => s.id && byId(s.id)?.level === "pro");
    assert.deepStrictEqual(pro.map((s) => s.id), []);
    const bad = paths.flatMap((p) => [p.lead, ...p.goals, ...p.steps.map((s) => s.reason)]).flatMap((text) =>
      rules.bannedPhrases.filter((r: { pattern: string; flags: string; max?: number }) => !r.max && new RegExp(r.pattern, r.flags).test(text)).map((r: { id: string }) => `${r.id}: ${text}`));
    assert.deepStrictEqual(bad, []);
  });

  await t.test("placeOf: số bài, bài tiếp trong chặng, hết chặng thì sang bài đầu chặng sau", async () => {
    const { course, placeOf } = await import("../lib/blog.ts");
    const [c1, c2] = course();
    const first = placeOf(c1.lessons[0].href)!;
    assert.deepStrictEqual([first.n, first.total, first.next?.href], [1, c1.lessons.length, c1.lessons[1].href]);
    const last = placeOf(c1.lessons.at(-1)!.href)!;
    assert.strictEqual(last.next?.href, c2.lessons[0].href);
    const extra = placeOf(c1.terms[0].href)!;
    assert.strictEqual(extra.n, undefined);
    assert.strictEqual(extra.next, undefined, "đọc thêm không có bài tiếp");
    assert.strictEqual(extra.chapter.href, c1.href);
    assert.strictEqual(placeOf("/blog/khong-co"), undefined);
  });
});
