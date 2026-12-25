"use client";

import { keepRelated } from "@/lib/personal";
import { usePersonal } from "@/lib/usePersonal";
import { PersonalBar } from "./PersonalToggle";
import { useMemo, useState } from "react";
import Link from "next/link";
import { colorBank } from "@/app/content";
import { useMods } from "@/lib/ppMods";
import { matchTags } from "@/lib/lensTags";
import { recipeScenes } from "@/lib/recipeScenes";
import { FilterPanel } from "./FilterPanel";
import { useSelectedLayoutSegments } from "next/navigation";

const F = colorBank.filter;

interface ColorsIndexProps {
  presets: typeof import("@/lib/zve10/presets").default;
}

export function ColorsIndex({ presets: every }: ColorsIndexProps) {
  // Cá nhân hóa: chỉ giữ công thức nối với túi đồ; không công thức nào nối thì hiện đủ
  const personal = usePersonal();
  const allPresets = useMemo(() => [...keepRelated(every, (p) => `/colors/${p.id}`, personal.hrefs)], [every, personal.hrefs]);
  const mods = useMods();
  const segments = useSelectedLayoutSegments();
  // /colors chưa chọn gì thì cột phải mở sẵn PP-001 (app/colors/(split)/page.tsx), nên đánh dấu nó
  const activeId = segments?.[segments.length - 1] ?? "pp-001";

  // Lọc theo tình huống: giữ lựa chọn khi đổi công thức vì index nằm ở layout
  const [on, setOn] = useState<ReadonlySet<string>>(new Set());
  const toggleScene = (id: string) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const tagged = useMemo(() => allPresets.map((preset) => ({ preset, tags: recipeScenes(preset.id) })), [allPresets]);

  const groups = useMemo(() => {
    if (on.size) {
      const shown = matchTags(tagged, on, F.groups).map((t) => t.preset);
      return new Map(shown.length ? [[F.count(shown.length), shown]] : []);
    }
    // Tìm công thức dùng thanh tìm kiếm chung trên thanh điều hướng
    const grouped = new Map<string, typeof allPresets>();
    for (const preset of allPresets) {
      if (!grouped.has(preset.group)) {
        grouped.set(preset.group, []);
      }
      grouped.get(preset.group)!.push(preset);
    }
    return grouped;
  }, [allPresets, tagged, on]);

  return (
    <div className="space-y-6">
      <PersonalBar state={personal} />
      <FilterPanel
        label={F.label}
        clearLabel={F.clear}
        groups={F.groups}
        tips={{ subject: F.hint }}
        on={on}
        count={(ids) => matchTags(tagged, ids, F.groups).length}
        toggle={toggleScene}
        clear={() => setOn(new Set())}
      />
      {mods.length > 0 && (
        <section>
          <h2 className="mb-2 px-4 text-footnote text-secondary">{colorBank.mod.mine}</h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {mods.map((mod) => {
              const base = allPresets.find((p) => p.id === mod.base);
              return (
                <Link
                  key={mod.id}
                  href={`/colors/${mod.base}#mod-${mod.id}`}
                  className="press press-card px-4 py-3 hover:bg-fill transition-colors duration-micro ease-ios active:bg-fill-strong flex items-center justify-between gap-2"
                >
                  <span className="min-w-0 truncate text-subhead font-semibold text-label">{mod.name}</span>
                  {base && <span className="flex-shrink-0 text-footnote text-secondary">{base.name}</span>}
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {on.size > 0 && groups.size === 0 && <p className="rounded-card bg-card p-4 text-subhead text-secondary shadow-card">{F.empty}</p>}
      {Array.from(groups.entries()).map(([group, items]) => (
        <section key={group}>
          <h2 className="mb-2 px-4 text-footnote text-secondary">
            {group}
          </h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {items.map((preset) => {
              const isActive = activeId === preset.id;
              return (
                <Link
                  key={preset.id}
                  href={`/colors/${preset.id}`}
                  className={`press press-card block px-4 py-3 hover:bg-fill transition-colors duration-micro ease-ios active:bg-fill-strong ${isActive ? "bg-fill" : ""}`}
                >
                  <div className="text-subhead font-semibold text-label">{preset.name}</div>
                  <p className="text-footnote text-secondary mt-1 line-clamp-2">
                    {preset.description_vi}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
