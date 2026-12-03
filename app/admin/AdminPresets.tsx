"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { PRESET_LIMITS, PresetError, validatePresetSets, type PresetSet, type PresetSlot } from "@/lib/presetSets";
import { DEFAULT_SLOT_SETTINGS, blankSet, copySet, fieldErrors, insertAt, moveItem, removeAt, searchSets, setsWithErrors, slugId, uniqueId, type FieldKey } from "@/lib/presetSetsEdit";
import { toSlug } from "@/lib/slug";
import { animatedClose, openDialog } from "@/lib/dialogClose";
import { SlotDashboard } from "@/app/components/SlotDashboard";
import type { BaseDefaults } from "@/lib/zve10/baseDefaults";
import { InfoTip } from "@/app/components/InfoTip";
import { Segmented } from "@/app/components/Segmented";
import { buttonClass } from "@/app/components/Button";
import { adminCopy as T } from "./copy";

/** Một bộ trong phiên sửa. orig: id lúc tải hoặc lưu gần nhất (null nếu bộ mới). auto: id còn tự lấy theo tên. */
type Row = { set: PresetSet; orig: string | null; auto: boolean };

const MAX_SETS = 50;

const inputBox = "h-11 w-full rounded-control border bg-card px-3 text-callout text-label placeholder:text-secondary focus-visible:outline-2 focus-visible:outline-accent";
const textBox = "block w-full rounded-control border bg-card px-3 py-2.5 text-callout text-label placeholder:text-secondary focus-visible:outline-2 focus-visible:outline-accent";
const border = (bad: boolean) => (bad ? "border-danger" : "border-separator");
const labelCls = "text-subhead font-semibold text-label";
const card = "rounded-card bg-card p-6 shadow-card";
const secondary = buttonClass("secondary", "shrink-0");
const primary = buttonClass("primary", "shrink-0");
const quiet = "press inline-flex h-11 shrink-0 items-center rounded-full px-5 text-subhead font-semibold text-label transition-colors duration-micro ease-ios hover:bg-fill disabled:opacity-40";
const danger = "press inline-flex h-11 shrink-0 items-center rounded-full px-5 text-subhead font-semibold text-danger transition-colors duration-micro ease-ios hover:bg-danger-fill disabled:opacity-40";
const iconBtn = "press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-label transition-colors duration-micro ease-ios hover:bg-fill-strong disabled:opacity-30";
const badge = "shrink-0 rounded-badge bg-fill px-2 py-0.5 text-footnote font-medium text-label";
const dialogCls = "dialog-sheet m-auto w-full max-w-sm rounded-card bg-card p-6 text-label shadow-card";

const toRows = (sets: PresetSet[]): Row[] => sets.map((set) => ({ set, orig: set.id, auto: false }));

function Chevron({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={up ? "M5 12.5 10 7.5l5 5" : "M5 7.5 10 12.5l5-5"} />
    </svg>
  );
}

/**
 * Quản lý bộ M1–M4 của data/preset-sets.json (chỉ chạy khi npm run dev).
 * Cột trái: tìm, đếm, chọn và đổi thứ tự bộ (thứ tự này là thứ tự hiện ở App và web). Cột phải: thông tin bộ và bốn ô (SlotDashboard).
 * Tạo bộ (trống hoặc từ bộ mẫu), nhân bản, xóa qua hộp thoại, hoàn tác lần xóa gần nhất. Lỗi hiện ngay dưới từng ô; còn lỗi thì không lưu.
 */
export function AdminPresets({ initialSets, baseDefaults }: { initialSets: PresetSet[]; baseDefaults?: BaseDefaults }) {
  const uid = useId();
  const [saved, setSaved] = useState<Row[]>(() => toRows(initialSets));
  const [draft, setDraft] = useState<Row[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [lastSaveTime, setLastSaveTime] = useState("");
  const [lastDeleted, setLastDeleted] = useState<{ row: Row; index: number } | null>(null);
  const [createMode, setCreateMode] = useState<"blank" | "template">("blank");
  const [createName, setCreateName] = useState("");
  const [template, setTemplate] = useState(0);
  const [saving, setSaving] = useState(false);
  const createDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);

  const isDirty = draft !== null;
  const rows = draft ?? saved;
  const sets = useMemo(() => rows.map((r) => r.set), [rows]);
  const row = rows[selected];
  const set = row?.set;
  const errs = useMemo(() => (set ? fieldErrors(set, sets, selected) : {}), [set, sets, selected]);
  const badSets = useMemo(() => new Set(setsWithErrors(sets)), [sets]);
  const visible = useMemo(() => searchSets(sets, query), [sets, query]);
  const listedCount = sets.filter((s) => !s.unlisted).length;

  const commit = (next: Row[], sel = selected) => {
    setDraft(next);
    setSelected(Math.max(0, Math.min(sel, next.length - 1)));
    setError("");
  };
  const patchSet = (p: Partial<PresetSet>) => commit(rows.map((r, i) => (i === selected ? { ...r, set: { ...r.set, ...p } as PresetSet } : r)));
  const othersIds = (except: number) => sets.filter((_, i) => i !== except).map((s) => s.id);

  // Tạo bộ: hộp thoại chọn bộ trống hoặc bộ mẫu
  const openCreate = () => {
    setCreateMode("blank");
    setCreateName("");
    setTemplate(selected);
    openDialog(createDialog.current);
  };
  const create = () => {
    const name = createName.trim() || (createMode === "template" ? T.copyName(sets[template].name) : T.newSetName);
    const taken = sets.map((s) => s.id);
    const added = createMode === "template" ? copySet(sets[template], name, taken) : blankSet(name, taken, T.slotName);
    commit([...rows, { set: added, orig: null, auto: true }], rows.length);
    setQuery("");
    animatedClose(createDialog.current);
  };
  const duplicate = () => {
    const added = copySet(set, T.copyName(set.name), sets.map((s) => s.id));
    commit(insertAt(rows, { set: added, orig: null, auto: true }, selected + 1), selected + 1);
  };

  // Xóa bộ: xác nhận trong hộp thoại, giữ bộ vừa xóa để hoàn tác
  const confirmDelete = () => {
    const { list, removed } = removeAt(rows, selected);
    setLastDeleted({ row: removed, index: selected });
    commit(list, selected);
    animatedClose(deleteDialog.current);
  };
  const undoDelete = () => {
    if (!lastDeleted) return;
    commit(insertAt(rows, lastDeleted.row, lastDeleted.index), Math.min(lastDeleted.index, rows.length));
    setLastDeleted(null);
  };

  const move = (from: number, to: number) => {
    commit(moveItem(rows, from, to), selected === from ? to : selected === to ? from : selected);
  };

  // Tên đổi thì id đổi theo chỉ khi bộ còn tự lấy id (bộ mới, chưa sửa id bằng tay, chưa lưu)
  const changeName = (name: string) =>
    commit(rows.map((r, i) => (i !== selected ? r : { ...r, set: { ...r.set, name, id: r.auto ? uniqueId(slugId(name), othersIds(i)) : r.set.id } })));
  const changeId = (raw: string) => commit(rows.map((r, i) => (i !== selected ? r : { ...r, auto: false, set: { ...r.set, id: toSlug(raw, PRESET_LIMITS.id) } })));

  // Ô trống không ghi vào bộ; cả 4 ô trống thì bỏ hẳn author
  const setAuthor = (field: "name" | "handle" | "avatar" | "link", value: string) => {
    const a = { name: "", handle: "", avatar: "", link: "", ...set.author, [field]: value };
    const author = a.name || a.handle || a.avatar || a.link
      ? { name: a.name, handle: a.handle, ...(a.avatar ? { avatar: a.avatar } : {}), ...(a.link ? { link: a.link } : {}) }
      : undefined;
    patchSet({ author });
  };

  const setRecommended = (on: boolean) =>
    commit(rows.map((r, i) => {
      const { recommended: _r, ...rest } = r.set;
      return { ...r, set: (i === selected ? on : false) ? { ...rest, recommended: true } : rest };
    }));
  const setUnlisted = (on: boolean) => {
    const { unlisted: _u, ...rest } = set;
    commit(rows.map((r, i) => (i === selected ? { ...r, set: on ? { ...rest, unlisted: true } : rest } : r)));
  };
  const setSlots = (slots: PresetSlot[]) => patchSet({ slots: slots as PresetSet["slots"] });

  const discard = () => {
    setDraft(null);
    setSelected((i) => Math.min(i, saved.length - 1));
    setLastDeleted(null);
    setError("");
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(sets, null, 2) + "\n"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "preset-sets.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const save = async () => {
    setSaving(true);
    try {
      setError("");
      validatePresetSets(sets);
      const res = await fetch("/admin/api", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sets) });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new PresetError(data.error || `HTTP ${res.status}`);
      }
      setSaved(toRows(sets));
      setDraft(null);
      const now = new Date();
      setLastSaveTime(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
    } catch (err) {
      setError(err instanceof PresetError ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = T.beforeUnload;
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [isDirty]);

  if (!set) return null;

  const errText = (key: FieldKey) => (errs[key] ? T.fieldError[errs[key]] : undefined);
  const errLine = (key: FieldKey) =>
    errs[key] ? (
      <p id={`${uid}-${key}-e`} className="mt-1.5 text-footnote font-medium text-danger">
        {errText(key)}
      </p>
    ) : null;
  const errProps = (key: FieldKey) => ({ "aria-invalid": !!errs[key], "aria-describedby": errs[key] ? `${uid}-${key}-e` : undefined });

  // Một ô tác giả: nhãn ngắn, lời dặn nằm trong nút "i"
  const authorField = (field: "name" | "handle" | "avatar" | "link", key: FieldKey, text: string, tip: string, max: number) => (
    <div key={field}>
      <div className="flex items-center gap-1.5">
        <label htmlFor={`${uid}-${key}`} className={labelCls}>
          {text}
        </label>
        <InfoTip entry={{ term: text, lines: [{ t: tip }] }} />
      </div>
      <input id={`${uid}-${key}`} value={set.author?.[field] ?? ""} maxLength={max} onChange={(e) => setAuthor(field, e.target.value)} {...errProps(key)} className={`${inputBox} ${border(!!errs[key])} mt-2`} />
      {errLine(key)}
    </div>
  );

  const status = error ? (
    <p role="alert" className="text-danger">
      {T.errorPrefix} {error}
    </p>
  ) : badSets.size > 0 ? (
    <p className="text-danger">{T.setsWithErrors(badSets.size)}</p>
  ) : isDirty ? (
    <p className="text-warning">{T.unsavedChanges}</p>
  ) : lastSaveTime ? (
    <p className="text-success">
      {T.savedAt} {lastSaveTime}
    </p>
  ) : null;

  return (
    <div className="grid gap-6 pb-32 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start">
      {/* Danh sách bộ */}
      <section aria-labelledby={`${uid}-list`} className={`${card} p-4 lg:sticky lg:top-24`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <h2 id={`${uid}-list`} className="text-title3 font-medium">
              {T.setList}
            </h2>
            <InfoTip entry={{ term: T.setList, lines: [{ t: T.orderTip }] }} />
          </div>
          <button type="button" onClick={openCreate} disabled={sets.length >= MAX_SETS} className={secondary}>
            {T.addSet}
          </button>
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={T.search} aria-label={T.search} className={`${inputBox} ${border(false)} mt-4`} />
        <p className="mt-3 text-footnote font-medium text-secondary" aria-live="polite">
          {T.counts(sets.length, listedCount)}
        </p>
        <ul className="mt-2 divide-y divide-separator">
          {visible.map((i) => {
            const s = sets[i];
            const on = i === selected;
            return (
              <li key={i} className="flex items-center gap-1 py-1">
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-current={on ? "true" : undefined}
                  className={`min-h-11 min-w-0 flex-1 rounded-control px-3 py-2 text-left transition-colors duration-micro ease-ios ${on ? "bg-fill" : "hover:bg-fill"}`}
                >
                  <span className={`block truncate text-callout text-label ${on ? "font-semibold" : "font-medium"}`}>{s.name || s.id}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="min-w-0 truncate font-mono text-footnote text-secondary">{s.id}</span>
                    {s.recommended && <span className={badge}>{T.defaultChip}</span>}
                    {s.unlisted && <span className={badge}>{T.unlistedChip}</span>}
                    {badSets.has(i) && <span className="shrink-0 rounded-badge bg-danger-fill px-2 py-0.5 text-footnote font-medium text-danger">{T.errorChip}</span>}
                  </span>
                </button>
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={T.moveUp(s.name)} className={iconBtn}>
                  <Chevron up />
                </button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === sets.length - 1} aria-label={T.moveDown(s.name)} className={iconBtn}>
                  <Chevron up={false} />
                </button>
              </li>
            );
          })}
        </ul>
        {visible.length === 0 && <p className="py-4 text-callout text-secondary">{T.noMatch}</p>}
      </section>

      <div className="min-w-0 space-y-6">
        {/* Thông tin bộ */}
        <section aria-labelledby={`${uid}-info`} className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id={`${uid}-info`} className="min-w-0 break-words text-title3 font-medium">
              {set.name || set.id}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={duplicate} disabled={sets.length >= MAX_SETS} className={secondary}>
                {T.duplicateSet}
              </button>
              <button type="button" onClick={() => openDialog(deleteDialog.current)} disabled={sets.length <= 1} className={danger}>
                {T.deleteSet}
              </button>
            </div>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-name`} className={labelCls}>
                {T.setName}
              </label>
              <input id={`${uid}-name`} value={set.name} maxLength={PRESET_LIMITS.name} onChange={(e) => changeName(e.target.value)} {...errProps("name")} className={`${inputBox} ${border(!!errs.name)} mt-2`} />
              {errLine("name")}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <label htmlFor={`${uid}-id`} className={labelCls}>
                  {T.setId}
                </label>
                <InfoTip entry={{ term: T.setId, lines: [{ t: T.setIdTip }] }} />
              </div>
              <input id={`${uid}-id`} value={set.id} maxLength={PRESET_LIMITS.id} onChange={(e) => changeId(e.target.value)} {...errProps("id")} className={`${inputBox} ${border(!!errs.id)} mt-2 font-mono`} />
              {errLine("id")}
              {!errs.id && row.orig && row.orig !== set.id && <p className="mt-1.5 text-footnote font-medium text-warning">{T.idChanged(row.orig)}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-description`} className={labelCls}>
                {T.setDescription}
              </label>
              <textarea
                id={`${uid}-description`}
                rows={2}
                value={set.description}
                maxLength={PRESET_LIMITS.description}
                onChange={(e) => patchSet({ description: e.target.value })}
                {...errProps("description")}
                className={`${textBox} ${border(!!errs.description)} mt-2`}
              />
              {errLine("description")}
            </div>
            {authorField("name", "authorName", T.authorName, T.authorNameTip, PRESET_LIMITS.authorName)}
            {authorField("handle", "authorHandle", T.authorHandle, T.authorHandleTip, PRESET_LIMITS.authorHandle)}
            {authorField("avatar", "authorAvatar", T.authorAvatar, T.authorAvatarTip, PRESET_LIMITS.url)}
            {authorField("link", "authorLink", T.authorLink, T.authorLinkTip, PRESET_LIMITS.url)}
            <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-callout text-label">
                <input type="checkbox" checked={set.recommended ?? false} onChange={(e) => setRecommended(e.target.checked)} className="h-5 w-5" />
                <span>{T.makeDefault}</span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-callout text-label">
                <input type="checkbox" checked={set.unlisted ?? false} onChange={(e) => setUnlisted(e.target.checked)} className="h-5 w-5" />
                <span>{T.unlisted}</span>
              </label>
            </div>
          </div>
        </section>

        {/* Bốn ô nhớ */}
        <section aria-labelledby={`${uid}-slots`} className={card}>
          <h2 id={`${uid}-slots`} className="text-title3 font-medium">
            {T.slots}
          </h2>
          <div className="mt-5">
            <SlotDashboard
              key={selected}
              setName={set.name}
              slots={set.slots}
              onChange={setSlots}
              baseDefaults={baseDefaults}
              reset={{ label: T.resetSlot, settings: DEFAULT_SLOT_SETTINGS }}
              labelErrors={[0, 1, 2, 3].map((i) => errText(`slot${i as 0 | 1 | 2 | 3}`))}
            />
          </div>
        </section>
      </div>

      {/* Thanh lưu: dính đáy màn hình */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-separator bg-card pb-safe">
        {/* Dồn về bên phải: góc dưới trái là chỗ nút công cụ dev của Next */}
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-end gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
          {lastDeleted && (
            <div className="flex items-center gap-2 text-footnote font-medium text-label">
              <span>{T.deleted(lastDeleted.row.set.name || lastDeleted.row.set.id)}</span>
              <button type="button" onClick={undoDelete} className={quiet}>
                {T.undoDelete}
              </button>
            </div>
          )}
          <div className="text-footnote font-medium">{status}</div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={discard} disabled={!isDirty || saving} className={quiet}>
              {T.undo}
            </button>
            <button type="button" onClick={downloadJson} className={secondary}>
              {T.downloadJson}
            </button>
            <button type="button" onClick={save} disabled={!isDirty || saving || badSets.size > 0} className={primary}>
              {T.save}
            </button>
          </div>
        </div>
      </div>

      {/* Hộp thoại tạo bộ */}
      <dialog
        ref={createDialog}
        aria-labelledby={`${uid}-create`}
        onClick={(e) => e.target === createDialog.current && animatedClose(createDialog.current)}
        onCancel={(e) => {
          e.preventDefault();
          animatedClose(createDialog.current);
        }}
        className={dialogCls}
      >
        <form
          method="dialog"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <h2 id={`${uid}-create`} className="text-title3 font-medium">
            {T.createTitle}
          </h2>
          <span className={`${labelCls} mt-5 block`}>{T.createFrom}</span>
          <Segmented
            className="mt-2"
            label={T.createFrom}
            value={createMode}
            onChange={setCreateMode}
            options={[
              { value: "blank", label: T.createBlank },
              { value: "template", label: T.createTemplate },
            ]}
          />
          {createMode === "template" && (
            <div className="mt-4">
              <label htmlFor={`${uid}-tpl`} className={labelCls}>
                {T.createTemplatePick}
              </label>
              <select id={`${uid}-tpl`} value={template} onChange={(e) => setTemplate(Number(e.target.value))} className={`${inputBox} ${border(false)} mt-2`}>
                {sets.map((s, i) => (
                  <option key={i} value={i}>
                    {s.name || s.id}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-4">
            <label htmlFor={`${uid}-cname`} className={labelCls}>
              {T.setName}
            </label>
            <input
              id={`${uid}-cname`}
              value={createName}
              maxLength={PRESET_LIMITS.name}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder={createMode === "template" && sets[template] ? T.copyName(sets[template].name) : T.newSetName}
              className={`${inputBox} ${border(false)} mt-2`}
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => animatedClose(createDialog.current)} className={quiet}>
              {T.cancel}
            </button>
            <button type="submit" className={primary}>
              {T.create}
            </button>
          </div>
        </form>
      </dialog>

      {/* Hộp thoại xóa bộ */}
      <dialog
        ref={deleteDialog}
        aria-labelledby={`${uid}-del`}
        aria-describedby={`${uid}-del-b`}
        onClick={(e) => e.target === deleteDialog.current && animatedClose(deleteDialog.current)}
        onCancel={(e) => {
          e.preventDefault();
          animatedClose(deleteDialog.current);
        }}
        className={dialogCls}
      >
        <h2 id={`${uid}-del`} className="text-title3 font-medium">
          {T.deleteTitle}
        </h2>
        <p id={`${uid}-del-b`} className="mt-2 text-body text-label">
          {T.deleteBody(set.name || set.id)}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => animatedClose(deleteDialog.current)} className={quiet}>
            {T.cancel}
          </button>
          <button type="button" onClick={confirmDelete} className={danger}>
            {T.deleteSet}
          </button>
        </div>
      </dialog>
    </div>
  );
}
