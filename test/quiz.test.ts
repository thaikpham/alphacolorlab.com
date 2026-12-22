import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REVIEW_DAYS, TEST_SIZE, answered, askedOf, dayOf, dueIds, parseQuiz, pickTest, questionId, shuffle, testPassed, type QuizState } from "../lib/quiz.ts";
import { quizBook, rawQuizzes } from "../lib/quizzes.ts";
import { course } from "../lib/blog.ts";

const rules = JSON.parse(readFileSync(new URL("../data/article-rules.json", import.meta.url), "utf8"));
const EMPTY: QuizState = { passed: [], review: {} };

test("mỗi bài chính có quiz: bài viết từ 3 câu, ghi chú từ 2 câu; không có quiz thừa", () => {
  const lessons = course().flatMap((c) => c.lessons);
  for (const l of lessons) assert.ok((rawQuizzes[l.href]?.length ?? 0) >= (l.note ? 2 : 3), `${l.href}: thiếu câu hỏi`);
  assert.deepEqual(Object.keys(rawQuizzes).filter((h) => !lessons.some((l) => l.href === h)), []);
});

test("mỗi câu có 3 hoặc 4 đáp án khác nhau, đúng một đáp án đúng, có giải thích; bài viết có mục đọc lại", () => {
  for (const [href, list] of Object.entries(rawQuizzes)) {
    for (const x of list) {
      const at = `${href}: ${x.q}`;
      assert.ok(x.options.length >= 3 && x.options.length <= 4, at);
      assert.equal(new Set(x.options).size, x.options.length, at);
      assert.ok(Number.isInteger(x.answer) && x.answer >= 0 && x.answer < x.options.length, at);
      assert.ok(x.why.endsWith(".") && /[?]$/.test(x.q), at);
      assert.equal(Boolean(x.section), !href.startsWith("/blog/kien-thuc/"), `${at}: section chỉ có ở bài viết`);
    }
  }
  // quizBook đổi section sang id đề mục, đề mục không có thì ném lỗi
  for (const { questions } of Object.values(quizBook())) for (const q of questions) assert.ok(!("section" in q));
});

test("chữ trong quiz theo data/article-rules.json", () => {
  const bad = Object.entries(rawQuizzes).flatMap(([href, list]) =>
    list.flatMap((x) => [x.q, x.why, ...x.options].flatMap((t) => rules.bannedPhrases.filter((b: { pattern: string; flags: string }) => new RegExp(b.pattern, b.flags).test(t)).map((b: { id: string }) => `${href}: ${b.id}: ${t}`))));
  assert.deepEqual(bad, []);
});

test("không đoán được đáp án theo vị trí hay độ dài", () => {
  const all = Object.values(rawQuizzes).flat();
  for (const i of [0, 1, 2]) assert.ok(all.filter((x) => x.answer === i).length < all.length * 0.5, `vị trí ${i} quá nhiều`);
  const longest = all.filter((x) => x.options.every((o, i) => i === x.answer || o.length < x.options[x.answer].length)).length;
  assert.ok(longest < all.length * 0.5, `${longest}/${all.length} đáp án đúng là câu dài nhất`);
});

test("mã câu hỏi không trùng, lưu và đọc lại được", () => {
  const book = quizBook();
  const ids = askedOf(book, Object.keys(book)).map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  const s: QuizState = { passed: Object.keys(book), review: Object.fromEntries(ids.map((id) => [id, { stage: 0, due: 5 }])) };
  assert.deepEqual(parseQuiz(JSON.stringify(s)), s);
});

test("parseQuiz: JSON hỏng hoặc sai dạng thì rỗng, bỏ phần tử lạ", () => {
  for (const raw of [null, "{hỏng", "5", "null", "[]"]) assert.deepEqual(parseQuiz(raw), EMPTY);
  const raw = JSON.stringify({
    passed: ["/blog/a", "/wiki/x", 5, "/blog/a"],
    review: { "a#1": { stage: 1, due: 9 }, "a#2": { stage: 3, due: 9 }, "a#3": { stage: 0, due: "9" }, "<b>": { stage: 0, due: 1 }, "a#4": null },
  });
  assert.deepEqual(parseQuiz(raw), { passed: ["/blog/a"], review: { "a#1": { stage: 1, due: 9 } } });
});

test("ôn tập: sai thì mai ôn lại, đúng thì sang mốc 3 rồi 7 ngày, đúng đủ ba lần thì thôi", () => {
  assert.deepEqual([...REVIEW_DAYS], [1, 3, 7]);
  const id = "a#1";
  assert.equal(answered(EMPTY, id, true, 10), EMPTY, "đúng ngay lần đầu thì không cần ôn");
  let s = answered(EMPTY, id, false, 10);
  assert.deepEqual(s.review[id], { stage: 0, due: 11 });
  assert.equal(answered(s, id, true, 10), s, "sửa đúng trong cùng ngày vẫn phải ôn");
  assert.deepEqual([dueIds(s, 10), dueIds(s, 11)], [[], [id]]);
  s = answered(s, id, true, 11);
  assert.deepEqual(s.review[id], { stage: 1, due: 14 });
  s = answered(s, id, true, 14);
  assert.deepEqual(s.review[id], { stage: 2, due: 21 });
  assert.deepEqual(answered(s, id, false, 21).review[id], { stage: 0, due: 22 });
  assert.deepEqual(answered(s, id, true, 21).review, {});
});

test("dayOf đổi ngày lúc nửa đêm theo giờ của máy", () => {
  assert.equal(dayOf(new Date(2026, 11, 23, 0, 1)) - dayOf(new Date(2026, 11, 22, 23, 59)), 1);
  assert.equal(dayOf(new Date(2026, 11, 22, 23, 59)), dayOf(new Date(2026, 11, 22, 0, 1)));
});

test("bài kiểm cuối chặng: tối đa 10 câu, không trùng, mỗi bài một câu trước khi lấy câu thứ hai; đạt từ 80%", () => {
  const book = quizBook();
  for (const c of course()) {
    const hrefs = c.lessons.map((l) => l.href);
    const picked = pickTest(book, hrefs);
    assert.equal(picked.length, Math.min(TEST_SIZE, askedOf(book, hrefs).length), c.slug);
    assert.equal(new Set(picked.map((p) => p.id)).size, picked.length);
    assert.equal(new Set(picked.map((p) => p.href)).size, Math.min(hrefs.length, TEST_SIZE), c.slug);
  }
  assert.deepEqual([testPassed(8, 10), testPassed(7, 10), testPassed(0, 0)], [true, false, false]);
  assert.deepEqual(shuffle([1, 2, 3], () => 0).sort(), [1, 2, 3]);
});

test("questionId: đổi câu thì đổi mã, cùng câu ở hai bài thì khác mã", () => {
  assert.notEqual(questionId("/blog/a", "x?"), questionId("/blog/a", "y?"));
  assert.notEqual(questionId("/blog/a", "x?"), questionId("/blog/b", "x?"));
});
