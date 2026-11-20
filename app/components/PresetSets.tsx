"use client";

import Link from "next/link";
import { kolSets } from "@/app/content";
import { readSaved, toggleSaved, useSavedSets, writeSaved } from "@/lib/savedSets";
import { Button } from "./Button";

/** Sưu tầm hoặc bỏ sưu tầm một bộ trên máy này. */
export function SaveSetButton({ id }: { id: string }) {
  const saved = useSavedSets().includes(id);
  return (
    <Button
      type="button"
      variant="secondary"
      aria-pressed={saved}
      onClick={() => writeSaved(toggleSaved(readSaved(), id))}
      className="shrink-0 aria-pressed:bg-fill-strong"
    >
      {saved ? kolSets.saved : kolSets.save}
    </Button>
  );
}

/** Một dòng bộ: tên, mở trang bộ, nút ở cuối (mặc định sưu tầm). byline: tên tác giả. action: nút thay thế (trang tài khoản: bỏ sưu tầm). */
export function SetRow({ id, name, byline, action }: { id: string; name: string; byline?: string; action?: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2 pr-3">
      <Link href={`/bo-m1-m4/${id}`} className="press press-card flex min-h-11 flex-1 items-center justify-between gap-3 px-4 py-2.5 transition-colors duration-micro ease-ios hover:bg-fill">
        <span className="min-w-0 text-body text-label">{name}</span>
        {byline && <span className="shrink-0 text-footnote text-secondary">{byline}</span>}
      </Link>
      {action ?? <SaveSetButton id={id} />}
    </li>
  );
}
