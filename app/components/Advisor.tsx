"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { wiki } from "@/app/content";
import { isAdvice } from "@/lib/advisor/advice";
import { pickOption, questionsFor, type Answers, type Owned, type Question } from "@/lib/advisor/questions";
import { saveAdvice, useSavedAdvice } from "@/lib/advisor/store";
import { useGear } from "@/lib/gear";
import { AdvisorResult, type LinkTitles } from "./AdvisorResult";
import { Button } from "./Button";
import { useWikiItems } from "./ProductIndex";

const A = wiki.advisor;
const PHASES = ["think", "write", "check"] as const;
type Phase = (typeof PHASES)[number] | "fix";
type Status = { at: "ask" } | { at: "wait"; phase: Phase } | { at: "error"; code: string };

/** Hỏi từng câu, gửi câu trả lời lên server rồi hiện ba mức mua. Kết quả gần nhất lưu trên máy nên mở lại trang vẫn còn. */
export function Advisor({ titles }: { titles: LinkTitles }) {
  const saved = useSavedAdvice();
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>({ at: "ask" });
  const [manual, setManual] = useState({ body: "", lens: "" });
  const bag = useGear();
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLDivElement>(null);

  useEffect(() => () => request.current?.abort(), []);

  const own = answers.start?.[0] === "own";
  const fromBag = bag.body.length > 0;
  const owned: Owned = !own ? { body: [], lens: [], acc: [] } : fromBag ? bag : { body: manual.body ? [manual.body] : [], lens: manual.lens ? [manual.lens] : [], acc: [] };
  // Đã có máy thì thêm một bước chọn đồ ngay sau câu đầu
  const [first, ...rest] = questionsFor(answers);
  const steps: (Question | "gear")[] = own ? [first, "gear", ...rest] : [first, ...rest];
  const current = steps[step];
  const ready = current === "gear" ? owned.body.length > 0 : (answers[current.id]?.length ?? 0) > 0;

  const go = (n: number) => {
    setStep(n);
    // Đưa con trỏ đọc màn hình về đầu câu mới
    requestAnimationFrame(() => heading.current?.focus());
  };

  const send = async () => {
    const stop = new AbortController();
    request.current = stop;
    setStatus({ at: "wait", phase: "think" });
    try {
      const picked = Object.fromEntries(questionsFor(answers).map((q) => [q.id, answers[q.id]]));
      const res = await fetch("/wiki/tu-van/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: picked, owned }), signal: stop.signal });
      const end = await readLines(res, (phase) => setStatus({ at: "wait", phase }));
      if (isAdvice(end.advice)) {
        saveAdvice({ advice: end.advice, owned: owned.body });
        setStatus({ at: "ask" });
      } else setStatus({ at: "error", code: end.error ?? "failed" });
    } catch {
      setStatus(stop.signal.aborted ? { at: "ask" } : { at: "error", code: "failed" });
    }
  };

  if (status.at === "wait") return <Waiting phase={status.phase} onCancel={() => request.current?.abort()} />;
  if (status.at === "error")
    return (
      <div role="alert" className="max-w-2xl rounded-card bg-card p-4 shadow-card">
        <p className="text-callout text-label text-pretty">{A.errors[status.code] ?? A.errors.failed}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="primary" onClick={send}>{A.errors.retry}</Button>
          <Button onClick={() => setStatus({ at: "ask" })}>{A.back}</Button>
        </div>
      </div>
    );
  if (saved)
    return <AdvisorResult saved={saved} titles={titles} onAgain={() => { saveAdvice(null); setAnswers({}); setStep(0); }} />;

  const last = step === steps.length - 1;
  return (
    <form
      className="max-w-2xl"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        if (last) void send();
        else go(step + 1);
      }}
    >
      <div ref={heading} tabIndex={-1} className="mb-3 outline-none">
        <p className="text-footnote text-secondary tabular-nums">{A.progress(step + 1, steps.length)}</p>
        <Bar part={(step + 1) / steps.length} />
      </div>
      <div className="rounded-card bg-card shadow-card">
        {current === "gear" ? (
          <GearStep bag={fromBag ? bag : null} manual={manual} onChange={setManual} />
        ) : (
          <QuestionStep key={current.id} question={current} picked={answers[current.id] ?? []} onPick={(o) => setAnswers({ ...answers, [current.id]: pickOption(current, answers[current.id] ?? [], o) })} />
        )}
      </div>
      <div className="mt-6 flex gap-3">
        {step > 0 && <Button type="button" onClick={() => go(step - 1)}>{A.back}</Button>}
        <Button type="submit" variant="primary" disabled={!ready}>{last ? A.submit : A.next}</Button>
      </div>
    </form>
  );
}

/** Đọc từng dòng JSON của /wiki/tu-van/api. Dòng cuối là {advice} hoặc {error}. */
async function readLines(res: Response, onPhase: (p: Phase) => void): Promise<{ advice?: unknown; error?: string }> {
  if (!res.body) return {};
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  let end: { advice?: unknown; error?: string } = {};
  for (;;) {
    const { done, value } = await reader.read();
    const lines = (rest + (value ?? "")).split("\n");
    rest = done ? "" : lines.pop()!;
    for (const l of lines) {
      if (!l.trim()) continue;
      const x = JSON.parse(l);
      if (x.phase) onPhase(x.phase);
      else end = x;
    }
    if (done) return end;
  }
}

/** Vạch tiến độ; con số hoặc trạng thái bằng chữ luôn đứng cạnh nên ẩn với trình đọc màn hình. */
function Bar({ part }: { part: number }) {
  return (
    <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-fill-strong">
      <div className="h-full rounded-full bg-accent transition-all duration-medium ease-ios motion-reduce:transition-none" style={{ width: `${part * 100}%` }} />
    </div>
  );
}

function QuestionStep({ question, picked, onPick }: { question: Question; picked: string[]; onPick: (option: string) => void }) {
  const many = (question.max ?? 1) > 1;
  return (
    <fieldset className="min-w-0 px-4 py-4">
      <legend className="float-left mb-2 w-full text-title3 font-medium text-label text-pretty">{question.q}</legend>
      {many && <p className="clear-both mb-2 text-footnote text-secondary">{A.upTo(question.max!)}</p>}
      <div className="clear-both -mx-2">
        {question.options.map(([id, label]) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-control px-2 py-2.5 transition-colors duration-micro ease-ios hover:bg-fill has-checked:bg-fill has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-accent">
            <input type={many ? "checkbox" : "radio"} name={question.id} checked={picked.includes(id)} onChange={() => onPick(id)} className="mt-0.5 size-5 flex-shrink-0 accent-accent" />
            <span className="min-w-0 flex-1 text-callout text-label text-pretty">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const select = "mt-1 block h-11 w-full rounded-control border border-separator bg-card px-3 text-callout text-label";

function GearStep({ bag, manual, onChange }: { bag: Owned | null; manual: { body: string; lens: string }; onChange: (m: { body: string; lens: string }) => void }) {
  const items = useWikiItems();
  const G = A.gear;
  const names = bag && items.filter((i) => [...bag.body, ...bag.lens, ...bag.acc].includes(i.slug));
  const options = (kind: string) => items.filter((i) => i.kind === kind).map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>);
  return (
    <div className="space-y-4 px-4 py-4">
      <h2 className="text-title3 font-medium text-label text-pretty">{G.q}</h2>
      {names ? (
        <>
          <p className="text-footnote text-secondary">{G.fromBag}</p>
          <ul className="space-y-1 text-callout text-label">{names.map((i) => <li key={i.slug}>{i.name}</li>)}</ul>
          <Link href="/tai-khoan" className="inline-flex min-h-11 items-center text-subhead font-semibold text-accent-text underline-offset-2 hover:underline">{G.edit}</Link>
        </>
      ) : (
        <>
          <label className="block text-subhead font-medium text-label">
            {G.body}
            <select value={manual.body} onChange={(e) => onChange({ ...manual, body: e.target.value })} className={select}>
              <option value="">{G.noBody}</option>
              {options("camera")}
            </select>
          </label>
          <label className="block text-subhead font-medium text-label">
            {G.lens}
            <select value={manual.lens} onChange={(e) => onChange({ ...manual, lens: e.target.value })} className={select}>
              <option value="">{G.noLens}</option>
              {options("lens")}
            </select>
          </label>
        </>
      )}
    </div>
  );
}

function Waiting({ phase, onCancel }: { phase: Phase; onCancel: () => void }) {
  const W = A.waiting;
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="max-w-2xl">
      <div className="rounded-card bg-card p-4 shadow-card">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-title3 font-medium text-label">{W.title}</h2>
          <span aria-hidden="true" className="text-subhead text-secondary tabular-nums">{seconds}s</span>
        </div>
        <p role="status" className="mt-2 text-callout text-label">{W[phase]}</p>
        <Bar part={(phase === "fix" ? 2 : PHASES.indexOf(phase) + 1) / 4} />
        {/* Chọn theo quy tắc thì có kết quả ngay, chỉ AI mới phải chờ lâu */}
        {seconds >= 3 && <p className="mt-4 text-footnote text-secondary">{W.time}</p>}
      </div>
      <Button className="mt-6" onClick={onCancel}>{W.cancel}</Button>
    </div>
  );
}
