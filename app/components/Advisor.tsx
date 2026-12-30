"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { wiki } from "@/app/content";
import { isAdvice } from "@/lib/advisor/advice";
import type { CameraFacts } from "@/lib/advisor/fit";
import { fromHash, photoOf, pickOption, questionsFor, relevant, type AdvisorRequest, type Answers, type Owned, type Question } from "@/lib/advisor/questions";
import { readDraft, saveAdvice, saveDraft, useSavedAdvice, type Saved } from "@/lib/advisor/store";
import { track } from "@/lib/stats";
import { useGear } from "@/lib/gear";
import { AdvisorLineup, useLineup } from "./AdvisorLineup";
import { AdvisorResult, type LinkTitles } from "./AdvisorResult";
import { Button } from "./Button";
import { useWikiItems } from "./ProductIndex";

const A = wiki.advisor;
const PHASES = ["think", "write", "check"] as const;
type Phase = (typeof PHASES)[number] | "fix";
const NOTHING: Owned = { body: [], lens: [], acc: [] };
type Status = { at: "ask" } | { at: "wait"; phase: Phase } | { at: "error"; code: string };

/** Hỏi từng câu, gửi câu trả lời lên server rồi hiện ba mức mua. Chạm một đáp án là sang câu sau. Kết quả gần nhất lưu trên máy nên mở lại trang vẫn còn; link kết quả của người khác thì chỉ xem, không ghi đè. Đang hỏi dở mà mở trang một máy rồi quay lại thì hỏi tiếp từ câu đó. */
export function Advisor({ titles, pool, lenses, priceDate }: { titles: LinkTitles; pool: CameraFacts[]; lenses: number; priceDate: string }) {
  const saved = useSavedAdvice();
  const [shared, setShared] = useState<Saved | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  /** Đang đổi thử một câu từ kết quả: trả lời xong thì quay lại kết quả ngay. */
  const [editing, setEditing] = useState(false);
  /** Bấm "Trả lời lại" khi đang xem link người khác gửi: hỏi từ đầu, kết quả cũ của máy này vẫn giữ tới khi có kết quả mới. */
  const [fresh, setFresh] = useState(false);
  const [status, setStatus] = useState<Status>({ at: "ask" });
  const [gear, setGear] = useState<Owned | null>(null);
  const bag = useGear();
  const request = useRef<AbortController | null>(null);
  const retry = useRef<() => void>(() => {});
  const soon = useRef<ReturnType<typeof setTimeout>>(undefined);
  const heading = useRef<HTMLDivElement>(null);

  const own = answers.start?.[0] === "own";
  const all = useLineup(pool, answers);
  const lineup = own ? null : all;
  const fromBag = !gear && bag.body.length > 0;
  const owned: Owned = !own ? NOTHING : (gear ?? (fromBag ? bag : NOTHING));

  /** link: kết quả mở từ link người khác gửi, không lưu đè kết quả của máy này. */
  const send = async (req: AdvisorRequest, link = false) => {
    clearTimeout(soon.current);
    request.current?.abort();
    const stop = new AbortController();
    request.current = stop;
    retry.current = () => void send(req, link);
    setStatus({ at: "wait", phase: "think" });
    try {
      const res = await fetch("/wiki/tu-van/api", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req), signal: stop.signal });
      const end = await readLines(res, (phase) => setStatus({ at: "wait", phase }));
      if (isAdvice(end.advice)) {
        const result = { advice: end.advice, request: req };
        setShared(link ? result : null);
        if (!link) {
          saveAdvice(result);
          track({ e: "advice", h: "advice" });
        }
        setEditing(false);
        setFresh(false);
        saveDraft(null);
        setStatus({ at: "ask" });
        window.scrollTo({ top: 0 });
      } else setStatus({ at: "error", code: end.error ?? "failed" });
    } catch {
      setStatus(stop.signal.aborted ? { at: "ask" } : { at: "error", code: "failed" });
    }
  };

  useEffect(() => {
    let live = true;
    const open = () => {
      const req = fromHash(location.hash);
      if (!req) return;
      // Xong mới xóa mã khỏi địa chỉ: trang bị dựng lại giữa chừng thì vẫn mở được từ đầu
      void send(req, true).then(() => { if (live) history.replaceState(null, "", location.pathname); });
    };
    open();
    const draft = readDraft();
    if (draft && !request.current) {
      // Chỉ đọc được sau khi trang đã hiện: sessionStorage không có trên máy chủ
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswers(draft.answers);
      setGear(draft.gear);
      setStep(draft.step);
      setEditing(draft.editing);
      setFresh(!draft.editing);
    }
    window.addEventListener("hashchange", open);
    return () => {
      live = false;
      window.removeEventListener("hashchange", open);
      clearTimeout(soon.current);
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (answers.start && (editing || fresh || !(shared ?? saved))) saveDraft({ answers, gear, step, editing });
  }, [answers, gear, step, editing, fresh, shared, saved]);

  const result = shared ?? saved;
  if (status.at === "wait") return <Waiting phase={status.phase} onCancel={() => request.current?.abort()} />;
  if (status.at === "error")
    return (
      <div role="alert" className="max-w-2xl rounded-card bg-card p-4 shadow-card">
        <p className="text-callout text-label text-pretty">{A.errors[status.code] ?? A.errors.failed}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => retry.current()}>{A.errors.retry}</Button>
          <Button onClick={() => setStatus({ at: "ask" })}>{A.back}</Button>
        </div>
      </div>
    );
  if (result && !editing && !fresh)
    return (
      <AdvisorResult
        key={JSON.stringify(result.request)}
        saved={result}
        titles={titles}
        priceDate={priceDate}
        pool={pool}
        onEdit={(id) => {
          setAnswers(result.request.answers);
          setGear(result.request.owned.body.length ? result.request.owned : null);
          setStep(stepsFor(result.request.answers).findIndex((s) => s !== "gear" && s.id === id));
          setEditing(true);
          window.scrollTo({ top: 0 });
        }}
        onAgain={() => {
          if (!shared) saveAdvice(null);
          saveDraft(null);
          setFresh(true);
          setShared(null);
          setAnswers({});
          setGear(null);
          setStep(0);
          window.scrollTo({ top: 0 });
        }}
      />
    );

  const steps = stepsFor(answers);
  const current = steps[step] ?? steps[0];
  const picked = current === "gear" ? [] : (answers[current.id] ?? []);
  const ready = current === "gear" ? owned.body.length > 0 : picked.length > 0;
  // Trả lời xong câu này là ra kết quả: câu cuối, hoặc đang đổi thử mà không thiếu câu nào khác
  const last = editing ? steps.every((s) => s === current || (s === "gear" ? owned.body.length > 0 : !!answers[s.id]?.length)) : step === steps.length - 1;

  const go = (n: number) => {
    clearTimeout(soon.current);
    setStep(n);
    // Đưa con trỏ đọc màn hình về đầu câu mới, và kéo câu mới vào màn hình nếu đang cuộn xuống dưới
    requestAnimationFrame(() => heading.current?.focus());
  };
  /** Sang câu sau. Đang đổi thử thì chỉ hỏi thêm câu còn thiếu, đủ rồi thì tính lại kết quả. */
  const next = (now: Answers) => {
    const list = stepsFor(now);
    const missing = list.findIndex((s) => (s === "gear" ? !owned.body.length : !now[s.id]?.length));
    const to = editing ? missing : step + 1;
    if (to >= 0 && to < list.length) go(to);
    else void send({ answers: relevant(now), owned: now.start[0] === "own" ? owned : NOTHING });
  };
  const pick = (q: Question, option: string, tapped: boolean) => {
    const now = relevant({ ...answers, [q.id]: pickOption(q, picked, option) });
    setAnswers(now);
    clearTimeout(soon.current);
    // Câu cuối để khách tự bấm "Xem combo"; dùng bàn phím thì bấm nút Tiếp
    if (tapped && (q.max ?? 1) === 1 && (editing || !last || q.id === "start")) soon.current = setTimeout(() => next(now), 280);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,42rem)_minmax(0,24rem)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) next(answers);
        }}
      >
        <div ref={heading} tabIndex={-1} className="mb-3 scroll-mt-24 outline-none">
          <p className="flex justify-between gap-3 text-footnote text-secondary tabular-nums">
            <span>{A.progress(step + 1, steps.length)}</span>
            {lineup && <span className="lg:hidden">{A.lineup.title(lineup.fit.length)}</span>}
          </p>
          <Bar part={(step + 1) / steps.length} />
        </div>
        <div className="rounded-card bg-card shadow-card">
          {current === "gear" ? (
            <GearStep bag={fromBag ? bag : null} gear={gear ?? NOTHING} onChange={setGear} />
          ) : (
            <QuestionStep key={current.id} question={current} picked={picked} onPick={(o, tapped) => pick(current, o, tapped)} />
          )}
        </div>
        <div className="mt-6 flex gap-3">
          {editing ? <Button type="button" onClick={() => { clearTimeout(soon.current); setEditing(false); saveDraft(null); }}>{A.back}</Button> : step > 0 && <Button type="button" onClick={() => go(step - 1)}>{A.back}</Button>}
          <Button type="submit" variant="primary" disabled={!ready}>{last ? A.submit : A.next}</Button>
        </div>
      </form>
      <AdvisorLineup answers={answers} lineup={lineup} lenses={lenses} priceDate={priceDate} />
    </div>
  );
}

/** Các bước theo câu đã trả lời. Đã có máy thì thêm bước chọn đồ ngay sau câu đầu. */
function stepsFor(answers: Answers): (Question | "gear")[] {
  const [first, ...rest] = questionsFor(answers);
  return answers.start?.[0] === "own" ? [first, "gear", ...rest] : [first, ...rest];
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

/** Lưới đáp án cân hàng: tám đáp án thì bốn cột, ba hoặc năm trở lên thì ba cột, còn lại hai cột. */
const columns = (n: number) => (n === 8 ? "sm:grid-cols-4" : n === 3 || n > 4 ? "sm:grid-cols-3" : "");

function QuestionStep({ question, picked, onPick }: { question: Question; picked: string[]; onPick: (option: string, tapped: boolean) => void }) {
  const many = (question.max ?? 1) > 1;
  /** Phím mũi tên trên radio cũng phát ra click: chỉ chạm hoặc chuột mới tự sang câu sau. */
  const tapped = useRef(false);
  return (
    <fieldset className="min-w-0 px-4 py-4">
      <legend className="float-left mb-2 w-full text-title3 font-medium text-label text-pretty">{question.q}</legend>
      {many && <p className="clear-both mb-2 text-footnote text-secondary">{A.upTo(question.max!)}</p>}
      <div className={`clear-both -mx-2 grid grid-cols-2 gap-1 ${columns(question.options.length)}`} onKeyDown={() => { tapped.current = false; }}>
        {question.options.map(([id, label]) => (
          <label key={id} onPointerDown={() => { tapped.current = true; }} className="cursor-pointer rounded-control p-2 transition-colors duration-micro ease-ios hover:bg-fill has-checked:bg-fill has-checked:ring-2 has-checked:ring-inset has-checked:ring-accent has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-label">
            {/* Chữ bên dưới đã nói đủ nên ảnh để alt trống. Ảnh sinh bằng npm run advisor:photos */}
            <Image src={photoOf(question, id)} alt="" width={640} height={427} unoptimized loading="eager" className="aspect-[3/2] w-full rounded-badge bg-fill-strong object-cover" />
            <span className="mt-2 flex items-start gap-2">
              {/* onClick chứ không phải onChange: chạm lại đáp án đã chọn vẫn sang câu sau */}
              <input type={many ? "checkbox" : "radio"} name={question.id} checked={picked.includes(id)} onChange={() => {}} onClick={() => onPick(id, tapped.current)} className="mt-0.5 size-5 flex-shrink-0 accent-accent" />
              <span className="min-w-0 flex-1 text-subhead text-label text-pretty">{label}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const select = "mt-1 block h-11 w-full rounded-control border border-separator bg-card px-3 text-callout text-label";

function GearStep({ bag, gear, onChange }: { bag: Owned | null; gear: Owned; onChange: (g: Owned) => void }) {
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
            <select value={gear.body[0] ?? ""} onChange={(e) => onChange({ ...gear, body: e.target.value ? [e.target.value] : [] })} className={select}>
              <option value="">{G.noBody}</option>
              {options("camera")}
            </select>
          </label>
          <label className="block text-subhead font-medium text-label">
            {G.lens}
            <select value={gear.lens[0] ?? ""} onChange={(e) => onChange({ ...gear, lens: e.target.value ? [e.target.value] : [] })} className={select}>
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
