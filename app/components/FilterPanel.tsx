"use client";

import { InfoTip } from "./InfoTip";

type Group = { id: string; label: string; chips: [string, string][] };

/** Bộ lọc thu gọn ở đầu một index (ống kính ở Product Wiki, công thức ở Color Bank): nhóm chip kèm số mục còn lại nếu chọn thêm chip đó. */
export function FilterPanel({ label, clearLabel, groups, tips = {}, on, count, toggle, clear, className = "" }: {
  label: string;
  clearLabel: string;
  groups: Group[];
  /** Giải thích trong nút "i" cạnh tên nhóm, theo id nhóm. */
  tips?: Record<string, string>;
  on: ReadonlySet<string>;
  /** Số mục khớp với một tập chip. */
  count: (ids: ReadonlySet<string>) => number;
  toggle: (id: string) => void;
  clear: () => void;
  className?: string;
}) {
  return (
    <details className={`disclosure group rounded-card bg-card shadow-card ${className}`}>
      <summary className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2">
        <span className="flex-1 text-subhead font-semibold">{label}</span>
        {on.size > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-footnote font-semibold text-on-accent tabular-nums">{on.size}</span>}
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-tertiary transition duration-short ease-ios group-open:rotate-90">
          <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="space-y-4 border-t border-separator px-4 pb-4 pt-3">
        {groups.map((g) => (
          <div key={g.id} role="group" aria-label={g.label}>
            <div className="mb-2 flex items-center gap-1.5">
              <h3 className="text-footnote text-secondary">{g.label}</h3>
              {tips[g.id] && <InfoTip entry={{ term: g.label, lines: [{ t: tips[g.id] }] }} />}
            </div>
            <div className="flex flex-wrap gap-2">
              {g.chips.map(([id, text]) => {
                const pressed = on.has(id);
                const n = count(pressed ? on : new Set([...on, id]));
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pressed}
                    disabled={!pressed && n === 0}
                    onClick={() => toggle(id)}
                    className={`relative h-9 rounded-full px-3 text-footnote transition duration-micro ease-ios after:absolute after:inset-x-0 after:-inset-y-1 disabled:cursor-not-allowed disabled:opacity-40 ${
                      pressed ? "bg-accent font-semibold text-on-accent" : "bg-fill font-medium text-label hover:bg-fill-strong"
                    }`}
                  >
                    {text} <span className={`tabular-nums ${pressed ? "" : "text-secondary"}`}>{n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {on.size > 0 && (
          <button type="button" onClick={clear} className="h-11 text-subhead font-semibold text-accent-text hover:underline">
            {clearLabel}
          </button>
        )}
      </div>
    </details>
  );
}
