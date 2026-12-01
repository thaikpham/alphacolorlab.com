"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gallery as G } from "@/app/content";
import type { PublicProject } from "@/lib/gallery/types";
import type { PublicPhoto } from "@/lib/gallery/publicPhoto";
import { submitState } from "@/lib/gallery/checks";
import { toWebJpeg } from "@/lib/gallery/resize";
import { InfoTip } from "../InfoTip";
import { ExifList, FlagBadges, formatTaken } from "./ExifList";

const T = G.submit;
const TOKEN_KEY = "gallery-token";
const profileKey = (slug: string) => `gallery-profile-${slug}`;

type Profile = { code: string; name: string; store: string };
/** Trạng thái một ô đang xử lý (chưa có thì ô đang nghỉ). */
type Busy = { state: "reading" } | { state: "uploading"; pct: number } | { state: "error"; message: string; file: File };

function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Trình duyệt chặn lưu (chế độ riêng tư): vẫn nộp được, chỉ không nhớ lần sau
  }
}

/** Khóa thí sinh của trình duyệt này: 64 ký tự ngẫu nhiên, giữ trong localStorage. */
function browserToken(): string {
  const old = load<string>(TOKEN_KEY);
  if (old && /^[A-Za-z0-9_-]{24,128}$/.test(old)) return old;
  const token = (crypto.randomUUID() + crypto.randomUUID()).replace(/-/g, "");
  save(TOKEN_KEY, token);
  return token;
}

const errorText = (code: string) => T.errors[code] ?? T.errors.server;

/** Gửi form có tiến trình (fetch chưa báo tiến trình tải lên). */
function send(form: FormData, onPct: (pct: number) => void): Promise<{ photo?: PublicPhoto; error?: string }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/gallery/api/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (e) => e.lengthComputable && onPct(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => resolve((xhr.response as { photo?: PublicPhoto; error?: string } | null) ?? { error: "server" });
    xhr.onerror = () => resolve({ error: "network" });
    xhr.send(form);
  });
}

const timeText = (iso: string) => formatTaken(new Date(iso).toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).replace(" ", "T")) ?? iso;

const inputCls = "h-11 w-full rounded-control border border-separator bg-card px-3 text-callout text-label";
const quietBtn = "inline-flex h-11 items-center justify-center rounded-full bg-fill px-5 text-subhead font-semibold text-label transition-colors duration-micro ease-ios hover:bg-fill-strong disabled:opacity-40";

export function SubmitForm({ project }: { project: PublicProject }) {
  const [profile, setProfile] = useState<Profile>({ code: "", name: "", store: "" });
  const [entered, setEntered] = useState(false);
  const [checking, setChecking] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PublicPhoto[]>([]);
  const [busy, setBusy] = useState<Record<string, Busy>>({});
  const token = useRef("");
  const state = submitState(project);
  const slots = project.situations;

  useEffect(() => {
    token.current = browserToken();
    const saved = load<Profile>(profileKey(project.slug));
    if (saved) setProfile(saved);
  }, [project.slug]);

  const enter = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = { code: profile.code.trim(), name: profile.name.trim().replace(/\s+/g, " "), store: profile.store.trim() };
    if (!p.name) return setFormError(T.errors.name);
    setChecking(true);
    setFormError(null);
    try {
      const r = await fetch("/gallery/api/mine", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project: project.slug, code: p.code, token: token.current }) });
      const data = (await r.json()) as { photos?: PublicPhoto[]; error?: string };
      if (!r.ok) return setFormError(errorText(data.error ?? "server"));
      save(profileKey(project.slug), p);
      setProfile(p);
      setPhotos(data.photos ?? []);
      setEntered(true);
    } catch {
      setFormError(T.errors.network);
    } finally {
      setChecking(false);
    }
  };

  /** Đọc EXIF, nén 1920px, tải lên. `slot`: mã ô (T1…) hoặc id tạm cho ảnh nộp tự do. */
  const upload = useCallback(
    async (file: File, slot: string, situation: string | null) => {
      const set = (b: Busy | null) => setBusy((all) => {
        const next = { ...all };
        if (b) next[slot] = b;
        else delete next[slot];
        return next;
      });
      if (file.type && file.type !== "image/jpeg") return set({ state: "error", message: T.jpegOnly, file });
      set({ state: "reading" });
      let web: { blob: Blob; width: number; height: number };
      try {
        web = await toWebJpeg(file);
      } catch {
        return set({ state: "error", message: T.errors.file, file });
      }
      const form = new FormData();
      form.set("project", project.slug);
      form.set("code", profile.code);
      form.set("token", token.current);
      form.set("name", profile.name);
      form.set("store", profile.store);
      if (situation) form.set("situation", situation);
      form.set("original", file, file.name);
      form.set("web", web.blob, "web.jpg");
      set({ state: "uploading", pct: 0 });
      const res = await send(form, (pct) => set({ state: "uploading", pct }));
      if (!res.photo) return set({ state: "error", message: errorText(res.error ?? "server"), file });
      const photo = res.photo;
      setPhotos((all) => [...all.filter((p) => !(situation && p.situation === situation)), photo]);
      set(null);
    },
    [project.slug, profile],
  );

  const remove = async (photo: PublicPhoto) => {
    const r = await fetch("/gallery/api/mine", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ project: project.slug, code: profile.code, token: token.current, deleteId: photo.id }) });
    if (r.ok) setPhotos(((await r.json()) as { photos: PublicPhoto[] }).photos);
  };

  const windowLine = [project.submit_open_at && state === "early" ? T.opensAt(timeText(project.submit_open_at)) : null, project.submit_close_at && state === "open" ? T.closesAt(timeText(project.submit_close_at)) : null].filter(Boolean).join(" · ");

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-title font-semibold">{T.title(project.name)}</h1>
        <InfoTip entry={T.rules} />
      </div>
      {windowLine && <p className="text-callout text-label">{windowLine}</p>}

      {state !== "open" ? (
        <p className="rounded-card bg-fill px-5 py-4 text-body text-label">{state === "early" ? T.early : T.closed}</p>
      ) : !entered ? (
        <form onSubmit={enter} className="rounded-card bg-card p-5 shadow-card space-y-4">
          <label className="block space-y-1.5">
            <span className="text-subhead font-semibold text-label">{T.code}</span>
            <input className={inputCls} value={profile.code} onChange={(e) => setProfile({ ...profile, code: e.target.value })} autoCapitalize="characters" autoComplete="off" required />
          </label>
          <label className="block space-y-1.5">
            <span className="text-subhead font-semibold text-label">{T.name}</span>
            <input className={inputCls} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} autoComplete="name" maxLength={80} required />
          </label>
          <label className="block space-y-1.5">
            <span className="text-subhead font-semibold text-label">{T.store}</span>
            <input className={inputCls} value={profile.store} onChange={(e) => setProfile({ ...profile, store: e.target.value })} maxLength={120} />
          </label>
          {formError && <p role="alert" className="text-callout font-semibold text-danger">{formError}</p>}
          <button type="submit" disabled={checking} className="inline-flex h-11 w-full items-center justify-center rounded-full bg-accent px-5 text-subhead font-semibold text-on-accent transition-opacity duration-micro ease-ios disabled:opacity-60">
            {T.start}
          </button>
        </form>
      ) : slots ? (
        <ul className="space-y-4">
          {slots.map((s) => (
            <li key={s.code}>
              <Slot label={`${s.code} · ${s.label}`} photo={photos.find((p) => p.situation === s.code) ?? null} busy={busy[s.code]} onFile={(f) => upload(f, s.code, s.code)} />
            </li>
          ))}
        </ul>
      ) : (
        <FreeUpload photos={photos} busy={busy} max={project.max_photos} onFiles={(files) => files.forEach((f, i) => upload(f, `new-${Date.now()}-${i}`, null))} onRemove={remove} />
      )}
    </div>
  );
}

/** Nút chọn file ẩn sau một nút bg-fill. */
function PickButton({ label, onFiles, multiple = false, disabled = false }: { label: string; onFiles: (files: File[]) => void; multiple?: boolean; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg"
        multiple={multiple}
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={quietBtn}>
        {label}
      </button>
    </>
  );
}

function Progress({ busy }: { busy: Busy | undefined }) {
  if (!busy || busy.state === "error") return null;
  const pct = busy.state === "uploading" ? busy.pct : 0;
  return (
    <div className="space-y-1.5" aria-live="polite">
      <p className="text-footnote font-semibold text-label">{busy.state === "reading" ? T.reading : T.uploading(pct)}</p>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-1.5 overflow-hidden rounded-full bg-fill">
        <div className="h-full rounded-full bg-accent transition-all duration-short ease-ios motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Slot({ label, photo, busy, onFile }: { label: string; photo: PublicPhoto | null; busy: Busy | undefined; onFile: (f: File) => void }) {
  const working = busy?.state === "reading" || busy?.state === "uploading";
  return (
    <section className="rounded-card bg-card p-4 shadow-card space-y-3" aria-label={label}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-callout font-semibold text-label">{label}</h2>
        {photo && !working && <span className="rounded-badge bg-success-fill px-2 py-0.5 text-footnote font-semibold text-success">{T.done}</span>}
      </div>
      {photo && <SubmittedPhoto photo={photo} />}
      <Progress busy={busy} />
      {busy?.state === "error" && (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert" className="text-callout font-semibold text-danger">{busy.message}</p>
          <button type="button" onClick={() => onFile(busy.file)} className={quietBtn}>{T.retry}</button>
        </div>
      )}
      <PickButton label={photo ? T.replace : T.pick} disabled={working} onFiles={(f) => onFile(f[0])} />
    </section>
  );
}

/** Ảnh đã nộp: ảnh nhỏ, cờ cảnh báo (server đọc lại từ file gốc), thông số. */
function SubmittedPhoto({ photo }: { photo: PublicPhoto }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt="" className="block h-auto w-full rounded-control bg-fill" />
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <FlagBadges flags={photo.flags} />
          {photo.flags.length > 0 && <InfoTip entry={G.flagHelp} />}
        </div>
        <details className="disclosure">
          <summary className="flex min-h-11 cursor-pointer items-center text-subhead font-semibold text-accent-text">{G.exif.camera}: {photo.camera ?? G.flags.no_exif}</summary>
          <ExifList photo={photo} />
        </details>
      </div>
    </div>
  );
}

function FreeUpload({ photos, busy, max, onFiles, onRemove }: { photos: PublicPhoto[]; busy: Record<string, Busy>; max: number; onFiles: (files: File[]) => void; onRemove: (p: PublicPhoto) => void }) {
  const pending = Object.values(busy).filter((b) => b.state !== "error").length;
  const left = max - photos.length - pending;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-callout font-semibold text-label">{T.count(photos.length, max)}</p>
        <PickButton label={T.add} multiple disabled={left <= 0} onFiles={(files) => onFiles(files.slice(0, Math.max(0, left)))} />
      </div>
      {Object.entries(busy).map(([k, b]) => (
        <div key={k} className="rounded-card bg-card p-4 shadow-card">
          {b.state === "error" ? <p role="alert" className="text-callout font-semibold text-danger">{b.message}</p> : <Progress busy={b} />}
        </div>
      ))}
      <ul className="space-y-4">
        {photos.map((p) => (
          <li key={p.id} className="rounded-card bg-card p-4 shadow-card space-y-3">
            <SubmittedPhoto photo={p} />
            <button type="button" onClick={() => onRemove(p)} className={quietBtn}>{T.remove}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
