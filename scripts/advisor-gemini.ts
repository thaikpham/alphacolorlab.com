/** Cho askAdvisor gọi Gemini để so với Claude: nhận yêu cầu dạng Messages API, gọi generateContent, trả lại luồng sự kiện cùng dạng.
 * Chỉ dùng cho scripts/advisor-bench.ts, không vào trang web. */
import type Anthropic from "@anthropic-ai/sdk";

type Block = { type: string; text?: string };
type Params = {
  model: string;
  max_tokens: number;
  system: Block[];
  messages: { role: string; content: string | Block[] }[];
  output_config: { effort: string; format: { schema: Record<string, unknown> } };
};

/** Tài liệu Gemini không nói rõ có nhận $defs, nên chép thẳng phần được tham chiếu vào chỗ dùng. */
export function inlineRefs(schema: unknown, defs = (schema as { $defs?: Record<string, unknown> }).$defs ?? {}): unknown {
  if (Array.isArray(schema)) return schema.map((x) => inlineRefs(x, defs));
  if (!schema || typeof schema !== "object") return schema;
  const ref = (schema as { $ref?: string }).$ref;
  if (ref) return inlineRefs(defs[ref.replace("#/$defs/", "")], defs);
  return Object.fromEntries(Object.entries(schema).filter(([k]) => k !== "$defs").map(([k, v]) => [k, inlineRefs(v, defs)]));
}

const plain = (c: string | Block[]) => (typeof c === "string" ? c : c.filter((b) => b.type === "text").map((b) => b.text ?? "").join(""));
const STOP: Record<string, string> = { STOP: "end_turn", MAX_TOKENS: "max_tokens" };

export function geminiClient(key: string, send: typeof fetch = fetch): Pick<Anthropic, "messages"> {
  const create = async (p: Params, { signal }: { signal?: AbortSignal } = {}) => {
    const res = await send(`https://generativelanguage.googleapis.com/v1beta/models/${p.model}:generateContent`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: plain(p.system) }] },
        contents: p.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: plain(m.content) }] })),
        generationConfig: {
          maxOutputTokens: p.max_tokens,
          responseMimeType: "application/json",
          responseJsonSchema: inlineRefs(p.output_config.format.schema),
          thinkingConfig: { thinkingLevel: p.output_config.effort.toUpperCase() },
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const x = await res.json();
    const c = x.candidates?.[0];
    const u = x.usageMetadata ?? {};
    const cached = u.cachedContentTokenCount ?? 0;
    const text = (c?.content?.parts ?? []).filter((t: { thought?: boolean }) => !t.thought).map((t: { text?: string }) => t.text ?? "").join("");
    return (async function* () {
      yield { type: "message_start", message: { usage: { input_tokens: (u.promptTokenCount ?? 0) - cached, cache_read_input_tokens: cached } } };
      yield { type: "content_block_start", index: 0, content_block: { type: "text", text } };
      // Token suy nghĩ của Gemini tính tiền như token trả về
      yield { type: "message_delta", delta: { stop_reason: STOP[c?.finishReason] ?? "refusal" }, usage: { output_tokens: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0) } };
    })();
  };
  return { messages: { create } } as unknown as Pick<Anthropic, "messages">;
}
