"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { wiki } from "@/app/content";
import { useIndexView } from "@/lib/indexView";
import { matchTags } from "@/lib/lensTags";
import { buttonClass } from "./Button";
import { FilterPanel } from "./FilterPanel";
import { Segmented } from "./Segmented";

const P = wiki.product;
const F = P.lensFilter;
type Kind = keyof typeof P.tabs;
export type IndexItem = { slug: string; href: string; kind: Kind; group: string; name: string; code: string; image: string; detail: string; tags: string[] };
type Group = { key: string; title: string; items: IndexItem[] };

const CAMERA_TITLE = { "full-frame": "fullframe", "aps-c": "apsc", compact: "compact", cinema: "cinema" } as const;
const row = "flex items-center gap-3 min-h-11 px-4 py-2 transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong";

type Browse = {
  items: IndexItem[];
  kind: Kind;
  setKind: (k: Kind) => void;
  on: Set<string>;
  toggle: (id: string) => void;
  clear: () => void;
};
const BrowseContext = createContext<Browse | null>(null);

function useBrowse(): Browse {
  const ctx = useContext(BrowseContext);
  if (!ctx) throw new Error("ProductBrowseProvider is missing");
  return ctx;
}

/** Mọi sản phẩm (tên, ảnh, đường dẫn) cho phần Tư vấn combo. */
export const useWikiItems = () => useBrowse().items;

/** Trạng thái chung của Product Wiki (loại, bộ lọc ống kính) cho cột index và lưới ở cột phải. Layout bọc quanh cả hai. */
export function ProductBrowseProvider({ items, children }: { items: IndexItem[]; children: ReactNode }) {
  const pathname = usePathname();
  const current = items.find((i) => i.href === pathname);
  const [kind, setKind] = useState<Kind>(current?.kind ?? "camera");
  // Opening a product of another kind (search, compare, a link) switches the list to that kind
  const [seen, setSeen] = useState(current?.slug);
  if (current && current.slug !== seen) {
    setSeen(current.slug);
    if (current.kind !== kind) setKind(current.kind);
  }
  const [on, setOn] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setOn((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return <BrowseContext.Provider value={{ items, kind, setKind, on, toggle, clear: () => setOn(new Set()) }}>{children}</BrowseContext.Provider>;
}

/** Nhóm món theo loại và bộ lọc; dùng chung cho cột index và lưới. */
function browse(items: IndexItem[], kind: Kind, on: Set<string>) {
  const of = (k: Kind) => items.filter((i) => i.kind === k);
  const lenses = of("lens");
  const shown = matchTags(lenses, on, F.groups);
  const groups: Group[] =
    kind === "camera"
      ? (["full-frame", "aps-c", "compact", "cinema"] as const).map((g) => ({
          key: g,
          title: P.cameras[CAMERA_TITLE[g]],
          items: of("camera").filter((i) => i.group === g),
        }))
      : kind === "accessory"
        ? Object.entries(P.accessoryGroups).map(([g, { title }]) => ({ key: g, title, items: of("accessory").filter((i) => i.group === g) }))
        : on.size
          ? [{ key: "filtered", title: F.count(shown.length), items: shown }]
          : P.lenses.series.flatMap((se) =>
              P.lenses.formats.map((f) => ({
                key: `${se.id}-${f.id}`,
                title: `${se.label} · ${f.label}`,
                items: lenses.filter((i) => i.group === f.id && i.tags.includes(se.id)),
              })),
            );
  return { lenses, groups };
}

function ProductCard({ item, active, eager }: { item: IndexItem; active: boolean; eager: boolean }) {
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className="group press press-card block overflow-hidden rounded-card bg-card shadow-card">
      <div className="relative aspect-[4/3] bg-card">
        <Image src={item.image} alt="" fill sizes="(min-width: 1536px) 14vw, (min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw" preload={eager} className="object-contain p-4" />
      </div>
      <div className={`border-t border-separator px-4 py-3 transition-colors duration-micro ease-ios ${active ? "bg-fill" : "group-hover:bg-fill"}`}>
        <p className="truncate text-subhead font-semibold text-label">{item.name}</p>
        <p className="truncate text-footnote text-secondary">{item.code}</p>
      </div>
    </Link>
  );
}

/** Index của Product Wiki: núm loại, bộ lọc ống kính (thu gọn), nhóm món. Lưới: chỉ thẻ; Danh sách: chỉ dòng. Khi Lưới, cột này hiện ở mọi kích thước (SplitLayout browse). */
export function ProductIndex({ advisor }: { advisor?: boolean }) {
  // Không lọc theo túi đồ: Product Wiki luôn hiện đủ sản phẩm, vì người dùng có thể mua thêm bất kỳ món nào
  const { items, kind, setKind, on, toggle, clear } = useBrowse();
  const view = useIndexView("wiki");
  const pathname = usePathname();
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Chỉ một kiểu (thẻ hoặc dòng) được render; chỉ cuộn tới mục đang mở khi cột này hiện (ở chi tiết Lưới thì bị ẩn)
    const shown = Array.from(list.current?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? []);
    shown.find((el) => el.offsetParent !== null)?.scrollIntoView({ block: "nearest" });
  }, [pathname, kind, view]);

  const { lenses, groups } = browse(items, kind, on);
  const grid = view === "grid";

  return (
    <div className="space-y-6">
      {/* Nút cam của /wiki; ở trang khác (cột index trái) là nút phụ */}
      {advisor && <Link href="/wiki/tu-van" aria-current={pathname === "/wiki/tu-van" ? "page" : undefined} className={buttonClass(pathname === "/wiki" ? "primary" : "secondary")}>{wiki.advisor.open}</Link>}

      <Segmented
        className={grid ? "md:max-w-md" : ""}
        options={(Object.keys(P.tabs) as Kind[]).map((k) => ({ value: k, label: P.tabs[k] }))}
        value={kind}
        onChange={setKind}
        optionClass="h-11 text-subhead"
      />

      {kind === "lens" && (
        <FilterPanel
          label={F.label}
          clearLabel={F.clear}
          groups={F.groups}
          tips={{ focal: F.focalHint, use: F.useHint }}
          on={on}
          count={(ids) => matchTags(lenses, ids, F.groups).length}
          toggle={toggle}
          clear={clear}
          className={grid ? "md:max-w-2xl" : ""}
        />
      )}

      {kind === "accessory" && (
        <div className="flex flex-wrap gap-2">
          {groups.filter((g) => g.items.length).map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => document.getElementById(`acc-${g.key}`)?.scrollIntoView({ block: "start" })}
              className="relative h-9 rounded-full bg-fill px-3 text-footnote font-medium text-label transition duration-micro ease-ios hover:bg-fill-strong after:absolute after:inset-x-0 after:-inset-y-1"
            >
              {g.title}
            </button>
          ))}
        </div>
      )}

      <div ref={list} className="space-y-6" aria-live={on.size ? "polite" : undefined}>
        {groups.some((g) => g.items.length) ? (
          groups.filter((g) => g.items.length).map((g, gi) => (
            <section key={g.key} id={kind === "accessory" ? `acc-${g.key}` : undefined}>
              <h2 className={`mb-2 text-footnote text-secondary ${grid ? "" : "px-4"}`}>{g.title}</h2>
              {grid ? (
                <ul className={`grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5${gi === 0 ? " stagger-in" : ""}`}>
                  {g.items.map((i, n) => (
                    <li key={i.slug}>
                      <ProductCard item={i} active={i.href === pathname} eager={gi === 0 && n < 2} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
                  {g.items.map((i) => (
                    <Link key={i.slug} href={i.href} aria-current={i.href === pathname ? "page" : undefined} className={`${row} ${i.href === pathname ? "bg-fill" : ""}`}>
                      <Image src={i.image} alt="" width={96} height={72} sizes="48px" className="h-9 w-12 flex-shrink-0 object-contain" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-subhead font-semibold text-label">{i.name}</span>
                        <span className="block truncate text-footnote text-secondary">{i.detail ? `${i.code} · ${i.detail}` : i.code}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))
        ) : (
          <p className="rounded-card bg-card p-4 text-subhead text-secondary shadow-card">{F.empty}</p>
        )}
      </div>
    </div>
  );
}