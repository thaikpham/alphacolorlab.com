/** Một lượt tư vấn: gọi Opus 5.6, kiểm kết quả, sai thì cho AI sửa đúng một lần. Chỉ server. */
import type Anthropic from "@anthropic-ai/sdk";
import { isAdvice, type Advice } from "./advice.ts";
import { checkAdvice } from "./check.ts";
import { ADVICE_SCHEMA, customerMessage, repairMessage, systemPrompt } from "./prompt.ts";
import type { AdvisorRequest } from "./questions.ts";

export const MODEL = "claude-opus-5-6";
const ATTEMPTS = 2;
// Gồm cả phần suy nghĩ
const MAX_TOKENS = 16000;

export type Phase = "think" | "write" | "check" | "fix";
export type Usage = { input: number; cacheWrite: number; cacheRead: number; output: number };

/** AI không trả được combo dùng được sau hai lần (sai khuôn, sai món, hoặc từ chối). usage: vẫn mất tiền nên vẫn phải ghi lại. */
export class UnusableAdvice extends Error {
  usage: Usage;
  constructor(message: string, usage: Usage) {
    super(message);
    this.usage = usage;
  }
}

/** USD theo giá Opus 5.6: vào 4, ra 20 mỗi triệu token; ghi bộ nhớ đệm 1,25 lần, đọc 5% giá vào. */
export const costUsd = (u: Usage) => (u.input * 4 + u.cacheWrite * 5 + u.cacheRead * 0.2 + u.output * 20) / 1e6;

export function parseAdvice(text: string): Advice | null {
  try {
    const x: unknown = JSON.parse(text);
    return isAdvice(x) ? x : null;
  } catch {
    return null;
  }
}

export async function askAdvisor(
  client: Pick<Anthropic, "messages">,
  req: AdvisorRequest,
  { onPhase = () => {}, onProblems = () => {}, signal, model = MODEL }: { onPhase?: (p: Phase) => void; onProblems?: (p: string[]) => void; signal?: AbortSignal; model?: string } = {},
): Promise<{ advice: Advice; usage: Usage }> {
  const usage: Usage = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: customerMessage(req) }];
  let problems: string[] = [];

  for (let n = 0; n < ATTEMPTS; n++) {
    onPhase(n ? "fix" : "think");
    const events = await client.messages.create(
      {
        model,
        max_tokens: MAX_TOKENS,
        system: [{ type: "text", text: systemPrompt(), cache_control: { type: "ephemeral" } }],
        messages,
        output_config: { effort: "medium", format: { type: "json_schema", schema: ADVICE_SCHEMA } },
        stream: true,
      },
      { signal },
    );
    const { content, stop, text } = await collect(events, usage, () => n === 0 && onPhase("write"));
    if (stop === "refusal") break;
    // Hết token hoặc sai khuôn: bỏ câu trả lời, gửi lại đúng yêu cầu cũ
    const advice = stop === "end_turn" ? parseAdvice(text) : null;
    if (!advice) { problems = [`Sai khuôn, stop_reason ${stop}`]; onProblems(problems); continue; }

    onPhase("check");
    problems = checkAdvice(advice, req);
    if (!problems.length) return { advice, usage };
    onProblems(problems);
    // Chỉ nối thêm, giữ nguyên khối suy nghĩ: Opus 5.6 trả lỗi 400 khi lượt trước bị sửa
    messages.push({ role: "assistant", content }, { role: "user", content: repairMessage(problems) });
  }
  throw new UnusableAdvice(problems.join("\n") || "refusal", usage);
}

/** Gom luồng sự kiện thành nội dung tin nhắn. Không dùng messages.stream(): bản đó tự đọc JSON và ném lỗi không kèm stop_reason khi JSON bị cắt. */
async function collect(events: AsyncIterable<Anthropic.RawMessageStreamEvent>, usage: Usage, onText: () => void) {
  const content: Anthropic.ContentBlockParam[] = [];
  let stop: Anthropic.StopReason | null = null;
  let output = 0; // message_delta ghi số cộng dồn
  for await (const e of events) {
    if (e.type === "message_start") {
      const u = e.message.usage;
      usage.input += u.input_tokens;
      usage.cacheWrite += u.cache_creation_input_tokens ?? 0;
      usage.cacheRead += u.cache_read_input_tokens ?? 0;
    } else if (e.type === "content_block_start") {
      content[e.index] = { ...e.content_block } as Anthropic.ContentBlockParam;
      if (e.content_block.type === "text") onText();
    } else if (e.type === "content_block_delta") {
      const b = content[e.index];
      if (e.delta.type === "text_delta" && b.type === "text") b.text += e.delta.text;
      else if (e.delta.type === "thinking_delta" && b.type === "thinking") b.thinking += e.delta.thinking;
      else if (e.delta.type === "signature_delta" && b.type === "thinking") b.signature = e.delta.signature;
    } else if (e.type === "message_delta") {
      stop = e.delta.stop_reason;
      output = e.usage.output_tokens;
    }
  }
  usage.output += output;
  const text = content.findLast((b) => b.type === "text");
  return { content, stop, text: text?.type === "text" ? text.text : "" };
}
