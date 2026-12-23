// Tư vấn combo: nhận câu trả lời, trả từng dòng JSON (NDJSON), dòng cuối là {advice} hoặc {error}.
// ADVISOR_AI tắt: chọn theo quy tắc ngay trên server. Bật: gọi Opus 5.6, báo {phase} khi đang chạy, khóa API chỉ ở server (ANTHROPIC_API_KEY).
import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { askAdvisor, costUsd, UnusableAdvice } from "@/lib/advisor/ask";
import { checkAdvice } from "@/lib/advisor/check";
import { ADVISOR_AI, ADVISOR_OPEN } from "@/lib/advisor/open";
import { pickAdvice } from "@/lib/advisor/pick";
import { withPrices } from "@/lib/advisor/prices";
import { parseRequest, type AdvisorRequest } from "@/lib/advisor/questions";
import { productBySlug } from "@/lib/wiki";

const MAX_BODY = 8192;
const NO_STORE = { "Cache-Control": "no-store" };
const NDJSON = { ...NO_STORE, "Content-Type": "application/x-ndjson; charset=utf-8" };
const fail = (status: 400 | 403 | 404) => NextResponse.json({ error: "failed" }, { status, headers: NO_STORE });

function errorCode(e: unknown): "no-key" | "busy" | "unusable" | "failed" {
  if (e instanceof UnusableAdvice) return "unusable";
  if (e instanceof Anthropic.AuthenticationError) return "no-key";
  if (e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status === 529)) return "busy";
  return "failed";
}

function byRules(request: AdvisorRequest): object {
  const advice = pickAdvice(request);
  const problems = checkAdvice(advice, request);
  if (!problems.length) return { advice };
  console.error("[tu-van] quy tắc chọn sai:", problems.join("; "));
  return { error: "unusable" };
}

export async function POST(req: Request) {
  if (!ADVISOR_OPEN) return fail(404);
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return fail(403);

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return fail(400);
    body = JSON.parse(text);
  } catch {
    return fail(400);
  }
  const request = parseRequest(body);
  if (!request) return fail(400);
  // Túi đồ cũ có thể còn món không có trong Product Wiki
  const real = (list: string[], kind: string) => list.filter((s) => productBySlug(s)?.kind === kind);
  request.owned = { body: real(request.owned.body, "camera"), lens: real(request.owned.lens, "lens"), acc: real(request.owned.acc, "accessory") };
  if (request.answers.start[0] === "own" && !request.owned.body.length) return fail(400);

  if (!ADVISOR_AI) return new Response(`${JSON.stringify(byRules(request))}\n`, { headers: NDJSON });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "no-key" }, { status: 503, headers: NO_STORE });

  // Khách đóng trang thì dừng gọi API để không tốn tiền
  const stop = new AbortController();
  req.signal.addEventListener("abort", () => stop.abort());
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(out) {
      const send = (line: object) => { if (!stop.signal.aborted) out.enqueue(encoder.encode(`${JSON.stringify(line)}\n`)); };
      try {
        const { advice, usage } = await askAdvisor(new Anthropic(), request, { onPhase: (phase) => send({ phase }), signal: stop.signal });
        console.info(`[tu-van] ${JSON.stringify(usage)} ~${costUsd(usage).toFixed(3)} USD`);
        send({ advice: withPrices(advice, request) });
      } catch (e) {
        if (e instanceof UnusableAdvice) console.info(`[tu-van] không dùng được ${JSON.stringify(e.usage)} ~${costUsd(e.usage).toFixed(3)} USD`);
        if (!stop.signal.aborted) console.error("[tu-van]", e instanceof Error ? `${e.name}: ${e.message}` : e);
        send({ error: errorCode(e) });
      }
      if (!stop.signal.aborted) out.close();
    },
    cancel() { stop.abort(); },
  });
  return new Response(stream, { headers: NDJSON });
}
