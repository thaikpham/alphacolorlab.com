"use client";

import { useEffect, useState } from "react";
import { blog } from "@/app/content";
import { useChecks } from "@/lib/checks";
import { useLearned } from "@/lib/learned";
import { addProgress, decodeProgress, encodeProgress, isEmpty, readProgress, type Progress } from "@/lib/progress";
import { useQuiz } from "@/lib/quiz";
import { Button } from "./Button";

const P = blog.transfer;

function Counts({ learned, review, checks }: { learned: number; review: number; checks: number }) {
  return (
    <dl className="grid grid-cols-3 gap-3">
      {[[P.learned, learned], [P.review, review], [P.checks, checks]].map(([label, n]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-footnote text-secondary">{label}</dt>
          <dd className="text-title3 font-medium text-label tabular-nums">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Trang mang tiến độ sang máy khác: máy cũ tạo link, máy mới mở link (#…) rồi bấm gộp. Phần sau dấu # không gửi lên máy chủ. */
export function ProgressTransfer() {
  const learned = useLearned();
  const quiz = useQuiz();
  const checks = useChecks();
  const [incoming, setIncoming] = useState<Progress>();
  const [state, setState] = useState<"none" | "bad" | "merged">("none");
  const [sent, setSent] = useState<"copied" | "failed">();

  useEffect(() => {
    const read = () => {
      const code = location.hash.slice(1);
      if (!code) return;
      void decodeProgress(code).then((p) => {
        setIncoming(p ?? undefined);
        setState(p ? "none" : "bad");
      });
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const merge = () => {
    if (!incoming) return;
    addProgress(incoming);
    setIncoming(undefined);
    setState("merged");
    history.replaceState(null, "", location.pathname);
  };
  const share = async () => {
    const url = `${location.origin}${location.pathname}#${await encodeProgress(readProgress())}`;
    try {
      await navigator.clipboard.writeText(url);
      setSent("copied");
    } catch {
      setSent("failed");
    }
  };

  const mine = { learned, quiz, checks };
  return (
    <div className="space-y-8">
      {(incoming || state !== "none") && (
        <section aria-live="polite">
          <h2 className="mb-3 text-title3 font-medium">{P.incoming}</h2>
          <div className="space-y-4 rounded-card bg-card px-4 py-4 shadow-card">
            {incoming ? (
              <>
                <Counts learned={incoming.learned.length} review={Object.keys(incoming.quiz.review).length} checks={incoming.checks.length} />
                <Button variant="primary" onClick={merge}>{P.merge}</Button>
              </>
            ) : (
              <p className="text-callout text-label text-pretty">{state === "merged" ? P.merged : P.bad}</p>
            )}
          </div>
        </section>
      )}
      <section>
        <h2 className="mb-3 text-title3 font-medium">{P.here}</h2>
        <div className="space-y-4 rounded-card bg-card px-4 py-4 shadow-card">
          <Counts learned={learned.length} review={Object.keys(quiz.review).length} checks={checks.length} />
          {!isEmpty(mine) && (
            <div className="flex flex-wrap items-center gap-3">
              <Button variant={incoming ? "secondary" : "primary"} onClick={share}>{P.copy}</Button>
              <p aria-live="polite" className="min-w-0 flex-1 basis-48 text-subhead text-label text-pretty">{sent && P[sent]}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
