/** npm run advisor:bench [-- --models=a,b --max-usd=5]: cho nhiều model trả lời cùng các hồ sơ khách, cùng lời nhắc và bộ kiểm của lib/advisor.
 * TỐN TIỀN THẬT. Đọc ANTHROPIC_API_KEY và GEMINI_API_KEY từ .env.local; thiếu khóa nào thì bỏ qua model của hãng đó.
 * Ghi vào .advisor-bench/ (không vào git): cham-diem.md giấu tên model để chủ dự án chấm, bang-diem.md có tên, giá và tốc độ. */
import { mkdirSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { wiki } from "../app/content.ts";
import { LEVELS, type Advice } from "../lib/advisor/advice.ts";
import { askAdvisor, UnusableAdvice, type Usage } from "../lib/advisor/ask.ts";
import { lessonTitle, recipeName } from "../lib/advisor/catalog.ts";
import { parseRequest, type AdvisorRequest } from "../lib/advisor/questions.ts";
import { productBySlug } from "../lib/wiki.ts";
import { geminiClient } from "./advisor-gemini.ts";

/** USD mỗi triệu token [vào, ghi đệm, đọc đệm, ra], lấy từ trang giá của hai hãng ngày 2026-12-22. Gemini 3.8 Flash tăng gấp đôi từ 2027-01-01. */
const PRICES: Record<string, [number, number, number, number]> = {
  "claude-opus-5-6": [4, 5, 0.2, 20],
  "claude-sonnet-5-6": [2, 2.5, 0.1, 10],
  "claude-haiku-5-5": [0.1, 0.125, 0.01, 0.5],
  "gemini-4-carbon": [4, 4, 0.2, 20],
  "gemini-4-neon": [3, 3, 0.15, 15],
  "gemini-4-hydrogen": [1.5, 1.5, 0.075, 7.5],
  "gemini-helium": [1.5, 1.5, 0.075, 7.5],
  "gemini-3.8-flash": [0.75, 0.75, 0.075, 3.75],
  "gemini-3.5-flash-lite": [0.3, 0.3, 0.03, 2.5],
};
const NO_CACHE = (u: Usage, [i, , , o]: [number, number, number, number]) => ((u.input + u.cacheWrite + u.cacheRead) * i + u.output * o) / 1e6;
const cost = (u: Usage, [i, w, r, o]: [number, number, number, number]) => (u.input * i + u.cacheWrite * w + u.cacheRead * r + u.output * o) / 1e6;

const NONE = { body: [], lens: [], acc: [] };
const PROFILES: { name: string; look: string; req: AdvisorRequest }[] = [
  {
    name: "Bố mẹ chụp con nhỏ, chưa có máy", look: "Bắt nét khi bé chạy, đủ sáng trong nhà, không quá nặng.",
    req: { answers: { start: ["phone"], use: ["kids"], medium: ["both"], miss: ["blur"], look: ["bokeh"], spend: ["40"], worry: ["hard"], dream: ["portrait"], tone: ["warm"], pace: ["grow"] }, owned: NONE },
  },
  {
    name: "Đi du lịch, muốn máy bỏ túi", look: "Phải nhẹ thật (dưới 800 g cả ống), không ép mua máy lớn.",
    req: { answers: { start: ["phone"], use: ["travel"], medium: ["photo"], miss: ["shake"], look: ["scene"], spend: ["70"], worry: ["bulky"], dream: ["wide"], tone: ["film"], pace: ["once"] }, owned: NONE },
  },
  {
    name: "Làm kênh video nói trước máy", look: "Có tính tới tiếng nói và góc rộng khi tự quay.",
    req: { answers: { start: ["phone"], use: ["content"], scene: ["talk"], vmiss: ["sound"], spend: ["25"], worry: ["hard"], dream: ["film"], tone: ["airy"], pace: ["try"] }, owned: NONE },
  },
  {
    name: "Có A6400 và ống kit, ảnh hay mờ, màu chưa ưng", look: "Nên khuyên sửa cài đặt trước khi mua; không xúi đổi máy vô cớ.",
    req: { answers: { start: ["own"], pain: ["blur", "color"], medium: ["photo"], look: ["story"], add: ["10"], worry: ["wrong"], dream: ["portrait"], tone: ["natural"], pace: ["grow"] }, owned: { body: ["a6400"], lens: ["e-pz-16-50mm-f3-5-5-6-oss"], acc: [] } },
  },
  {
    name: "Có ZV-E10, nhận chụp tiệc cưới, tối bị nhiễu", look: "Ống khẩu lớn hoặc đèn trước, full-frame ở mức cao; có thẻ, pin dự phòng.",
    req: { answers: { start: ["own"], pain: ["noise", "bokeh"], medium: ["both"], look: ["bokeh"], add: ["50"], worry: ["none"], dream: ["flash"], tone: ["warm"], pace: ["work"] }, owned: { body: ["zv-e10"], lens: ["e-pz-16-50mm-f3-5-5-6-oss"], acc: [] } },
  },
];

type Run = { model: string; profile: number; advice: Advice | null; error: string | null; firstTry: boolean; problems: string[]; seconds: number; usage: Usage };
const ZERO: Usage = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };

try { process.loadEnvFile(".env.local"); } catch { /* chưa có file */ }
const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
const { ANTHROPIC_API_KEY, GEMINI_API_KEY } = process.env;
const maxUsd = Number(arg("max-usd") ?? 5);
const asked = arg("models")?.split(",") ?? Object.keys(PRICES);
const unknown = asked.filter((m) => !PRICES[m]);
if (unknown.length) { console.error(`Không có giá của: ${unknown.join(", ")}`); process.exit(1); }
for (const p of PROFILES) {
  if (!parseRequest(p.req)) { console.error(`Hồ sơ sai: ${p.name}`); process.exit(1); }
  for (const s of [...p.req.owned.body, ...p.req.owned.lens]) if (!productBySlug(s)) { console.error(`Hồ sơ "${p.name}": không có ${s}`); process.exit(1); }
}
const models = asked.filter((m) => (m.startsWith("claude") ? ANTHROPIC_API_KEY : GEMINI_API_KEY));
for (const m of asked) if (!models.includes(m)) console.log(`Bỏ qua ${m}: chưa có ${m.startsWith("claude") ? "ANTHROPIC_API_KEY" : "GEMINI_API_KEY"} trong .env.local`);
if (process.argv.includes("--check") || !models.length) process.exit(models.length ? 0 : 1);

const claude = ANTHROPIC_API_KEY ? new Anthropic() : null;
const gemini = GEMINI_API_KEY ? geminiClient(GEMINI_API_KEY) : null;
let spent = 0;

async function ask(model: string, profile: number): Promise<Run> {
  const problems: string[] = [];
  const run = { model, profile, advice: null, error: null, problems, usage: ZERO } as unknown as Run;
  const t = Date.now();
  try {
    const r = await askAdvisor((model.startsWith("claude") ? claude : gemini)!, PROFILES[profile].req, { model, onProblems: (p) => problems.push(...p), signal: AbortSignal.timeout(300_000) });
    run.advice = r.advice;
    run.usage = r.usage;
  } catch (e) {
    run.error = e instanceof Error ? e.message : String(e);
    if (e instanceof UnusableAdvice) run.usage = e.usage;
  }
  run.seconds = (Date.now() - t) / 1000;
  run.firstTry = !!run.advice && !problems.length;
  spent += cost(run.usage, PRICES[model]);
  console.log(`${model.padEnd(24)} ${PROFILES[profile].name}: ${run.advice ? (run.firstTry ? "đạt" : "đạt sau khi sửa") : `HỎNG (${run.error})`}, ${run.seconds.toFixed(0)}s, ${cost(run.usage, PRICES[model]).toFixed(4)} USD`);
  return run;
}

// Các model chạy song song, hồ sơ của một model chạy lần lượt để dùng lại bộ nhớ đệm như khi có khách thật
const runs = (await Promise.all(models.map(async (model) => {
  const out: Run[] = [];
  for (let i = 0; i < PROFILES.length; i++) {
    if (spent >= maxUsd) { console.log(`${model}: dừng, đã tiêu ${spent.toFixed(2)} USD`); break; }
    out.push(await ask(model, i));
  }
  return out;
}))).flat();

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const name = (slug: string) => productBySlug(slug)?.name ?? slug;
// Xáo thứ tự để người chấm không đoán được model
const letters = new Map([...models].map((m) => [m, Math.random()] as const).sort((a, b) => a[1] - b[1]).map(([m], i) => [m, String.fromCharCode(65 + i)]));

function adviceText(a: Advice): string {
  const R = wiki.advisor.result;
  const tier = (l: (typeof LEVELS)[number]) => {
    const t = a.tiers[l];
    return [`**${R.tiers[l]}${l === a.pick ? ` (${R.pick})` : ""}**: ${t.summary} Dùng với ${name(t.body)}.`, ...t.items.map((i) => `- ${name(i.slug)}: ${i.does} ${i.fits}`), `- ${R.gain[l]}: ${t.gain}`, `- ${R.stop} ${t.stopIf}`].join("\n");
  };
  return [a.need, a.wait && `**${R.wait}**: ${a.wait}`, ...LEVELS.map(tier), `${R.why}: ${a.pickWhy}`, `${R.steps.next}: ${name(a.next.slug)}. ${a.next.why}`, `Màu: ${a.recipe ? recipeName(a.recipe) : "không"}. Bài học: ${a.lessons.map((l) => lessonTitle(l)).join("; ") || "không"}`].filter(Boolean).join("\n\n");
}

const blind = PROFILES.map((p, i) => {
  const answers = runs.filter((r) => r.profile === i).sort((a, b) => letters.get(a.model)!.localeCompare(letters.get(b.model)!));
  return [`## ${i + 1}. ${p.name}`, `Nên để ý: ${p.look}`, ...answers.map((r) => `### ${letters.get(r.model)}\n\n${r.advice ? adviceText(r.advice) : "Không trả được combo dùng được."}`)].join("\n\n");
});
const table = models.map((m) => {
  const mine = runs.filter((r) => r.model === m);
  const paid = mine.filter((r) => r.usage.output);
  return { m, ok: mine.filter((r) => r.advice).length, first: mine.filter((r) => r.firstTry).length, n: mine.length, s: avg(paid.map((r) => r.seconds)), usd: avg(paid.map((r) => cost(r.usage, PRICES[m]))), cold: avg(paid.map((r) => NO_CACHE(r.usage, PRICES[m]))), out: avg(paid.map((r) => r.usage.output)) };
}).sort((a, b) => b.ok - a.ok || b.first - a.first || a.usd - b.usd);
const board = [
  "| Model | Ký hiệu | Dùng được | Đúng ngay lần đầu | Giây mỗi lượt | USD mỗi lượt | USD khi không có bộ nhớ đệm | Token trả về |",
  "|---|---|---|---|---|---|---|---|",
  ...table.map((r) => `| ${r.m} | ${letters.get(r.m)} | ${r.ok}/${r.n} | ${r.first}/${r.n} | ${r.s.toFixed(0)} | ${r.usd.toFixed(4)} | ${r.cold.toFixed(4)} | ${r.out.toFixed(0)} |`),
].join("\n");
const faults = runs.filter((r) => r.problems.length || r.error).map((r) => `- ${r.model}, hồ sơ ${r.profile + 1}: ${[...r.problems, r.error && !r.problems.join("\n").includes(r.error) ? r.error : ""].filter(Boolean).join("; ").replace(/\n/g, "; ")}`);

mkdirSync(".advisor-bench", { recursive: true });
writeFileSync(".advisor-bench/cham-diem.md", `# Chấm tư vấn combo (giấu tên model)\n\nVới mỗi hồ sơ, ghi câu trả lời bạn thấy hay nhất. Tên model ở bang-diem.md, xem sau khi chấm.\n\n${blind.join("\n\n")}\n`);
writeFileSync(".advisor-bench/bang-diem.md", `# Bảng điểm\n\n${board}\n\n## Lỗi bộ kiểm bắt được\n\n${faults.join("\n") || "Không có."}\n`);
writeFileSync(".advisor-bench/runs.json", JSON.stringify(runs, null, 1));
console.log(`\n${board}\n\nTổng ${spent.toFixed(2)} USD. Xem .advisor-bench/cham-diem.md`);
