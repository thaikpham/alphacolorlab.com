"use client";

import { useEffect, useId, useRef, useState } from "react";
import { blog } from "@/app/content";
import {
  BACK, F_STOPS, FOCALS, ISOS, LENS_F, LIGHTS, NEAR, SHARP, SPEEDS,
  blurOf, develop, evOf, fieldOf, layerOf, miredShift, motionOf, noiseOf, over, shakeOf, soften, streak, whiteGains,
  type Layer, type Light, type SimKind,
} from "@/lib/sim";
import { InfoTip } from "./InfoTip";
import { Segmented } from "./Segmented";

const S = blog.sim;
const W = 600;
const H = 400;

/* Tranh gốc ở public/sim (scripts/illustrations/sim.mjs): cảnh 660×440, người 400×480 với chân ở y = 440 và cao khoảng 390. */
type Art = { land: HTMLImageElement; stand: HTMLImageElement; run: HTMLImageElement };
let art: Promise<Art> | undefined;
const image = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = src;
  });
const loadArt = () =>
  (art ??= Promise.all([image("/sim/canh.svg"), image("/sim/dung.svg"), image("/sim/chay.svg")])
    .then(([land, stand, run]) => ({ land, stand, run }))
    .catch((e) => { art = undefined; throw e; }));

/** Vẽ một phần tranh thành lớp điểm ảnh. */
function raster(draw: (ctx: CanvasRenderingContext2D) => void): Layer {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  draw(ctx);
  return layerOf(ctx.getImageData(0, 0, W, H).data, W, H);
}
const land = (a: Art, zoom = 1) => raster((c) => {
  const w = W * zoom;
  const h = H * zoom;
  c.drawImage(a.land, (W - w) * 0.46, (H - h) * 0.55, w, h);
});
/** Người cao `size` lần chiều cao khung; `top` là vị trí đỉnh đầu, `x` là tâm. */
const person = (img: HTMLImageElement, size: number, top: number, x = 0.5) => raster((c) => {
  const k = (size * H) / 392;
  c.drawImage(img, W * x - 200 * k, H * top - 48 * k, 400 * k, 480 * k);
});

type Paint = (a: Art) => { layer: Layer; gains?: [number, number, number]; noise?: number };

/** Khung ảnh: vẽ lại ở khung hình kế tiếp khi thông số đổi. */
function Screen({ paint, dep, label }: { paint: Paint; dep: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    let frame = 0;
    loadArt().then((a) => {
      if (!live) return;
      frame = requestAnimationFrame(() => {
        const ctx = ref.current?.getContext("2d");
        if (!ctx) return;
        const { layer, gains, noise } = paint(a);
        const out = ctx.createImageData(W, H);
        develop(layer, out.data, { gains, noise });
        ctx.putImageData(out, 0, 0);
      });
    }, () => live && setFailed(true));
    return () => { live = false; cancelAnimationFrame(frame); };
    // paint đổi theo dep: mọi thông số của mô phỏng nằm trong dep
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dep]);
  return failed
    ? <p className="grid aspect-[3/2] place-items-center bg-fill px-4 text-callout text-label">{S.failed}</p>
    : <canvas ref={ref} width={W} height={H} role="img" aria-label={label} className="block aspect-[3/2] w-full bg-fill" />;
}

/** Thanh kéo theo nấc: giá trị là vị trí trong dãy. */
function Dial({ label, value, max, min = 0, step = 1, text, onChange }: { label: string; value: number; max: number; min?: number; step?: number; text: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-subhead text-label">{label}</label>
        <span className="whitespace-nowrap text-subhead font-semibold text-label tabular-nums">{text}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full accent-accent" />
    </div>
  );
}
function Pick<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div>
      <p className="mb-2 text-subhead text-label">{label}</p>
      <Segmented options={options} value={value} onChange={onChange} label={label} mode="radio" optionClass="min-h-11 px-2 text-subhead" />
    </div>
  );
}

/** Khung chung: ảnh, một dòng kết quả đọc từ ảnh, các núm, rồi nhiệm vụ. */
function Shell({ kind, screen, reading, done, children }: { kind: SimKind; screen: React.ReactNode; reading: string; done: boolean; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{S.title}</h2>
        <InfoTip entry={S[kind].tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        {screen}
        <p aria-live="polite" className="px-4 py-3 text-callout font-semibold text-label tabular-nums">{reading}</p>
        <div className="grid gap-x-8 gap-y-4 px-4 py-4 sm:grid-cols-2">{children}</div>
        <div className="flex items-start gap-3 px-4 py-4">
          <span className={`grid size-7 flex-shrink-0 place-items-center rounded-full ${done ? "bg-success-fill text-success" : "bg-fill text-secondary"}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              {done ? <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /> : <circle cx="8" cy="8" r="4.5" stroke="currentColor" strokeWidth="1.5" />}
            </svg>
          </span>
          <p className="min-w-0 pt-0.5 text-callout text-label text-pretty">
            <span className="font-semibold">{done ? S.done : S.task}</span> {S[kind].task}
          </p>
        </div>
      </div>
    </section>
  );
}

const speed = (i: number) => `1/${SPEEDS[i]}`;

function Exposure() {
  const [f, setF] = useState(3);
  const [s, setS] = useState(4);
  const [iso, setIso] = useState(0);
  const ev = evOf(f, s, iso);
  const blur = blurOf(50, F_STOPS[f], 2.5, 10);
  const motion = motionOf(1 / SPEEDS[s], 2);
  const T = S.exposure;
  const reading = [ev === 0 ? T.right : ev < 0 ? T.under(-ev) : T.over(ev), motion <= SHARP ? T.frozen : T.moving, iso >= 5 && T.noisy].filter(Boolean).join(", ");
  return (
    <Shell
      kind="exposure"
      reading={`${reading}.`}
      done={ev === 0 && motion <= SHARP && F_STOPS[f] <= 4}
      screen={
        <Screen
          dep={`${f}/${s}/${iso}`}
          label={T.alt(reading)}
          paint={(a) => ({
            layer: over(soften(land(a, 1.4), (blur * H) / 2 * 1.6), streak(person(a.run, 0.82, 0.12), motion * H, 0)),
            gains: [2 ** ev, 2 ** ev, 2 ** ev],
            noise: noiseOf(iso),
          })}
        />
      }
    >
      <Dial label={S.labels.f} value={f} max={F_STOPS.length - 1} text={`f/${F_STOPS[f]}`} onChange={setF} />
      <Dial label={S.labels.speed} value={s} max={SPEEDS.length - 1} text={S.seconds(speed(s))} onChange={setS} />
      <Dial label={S.labels.iso} value={iso} max={ISOS.length - 1} text={`ISO ${ISOS[iso]}`} onChange={setIso} />
    </Shell>
  );
}

function Blur() {
  const [n, setN] = useState(1);
  const [focal, setFocal] = useState(0);
  const [near, setNear] = useState(1);
  const [back, setBack] = useState(0);
  const blur = blurOf(FOCALS[focal], LENS_F[n], NEAR[near], BACK[back]);
  const T = S.blur;
  const level = blur * H < 1.2 ? 0 : blur * H < 5 ? 1 : 2;
  return (
    <Shell
      kind="blur"
      reading={T.levels[level]}
      done={LENS_F[n] >= 5.6 && level === 2}
      screen={
        <Screen
          dep={`${n}/${focal}/${near}/${back}`}
          label={T.alt(T.levels[level])}
          paint={(a) => {
            // Bé cao 0,8m: chiếm 0.8/field chiều cao khung. Đứng xa thì chân chạm vạch 92%, đứng gần thì giữ đầu trong khung.
            const size = 0.8 / fieldOf(FOCALS[focal], NEAR[near]);
            return { layer: over(soften(land(a, 1 + (FOCALS[focal] / 16 - 1) * 0.35), (blur * H) / 2 * 1.6), person(a.stand, size, Math.max(0.1, 0.92 - size))) };
          }}
        />
      }
    >
      <Dial label={S.labels.f} value={n} max={LENS_F.length - 1} text={`f/${LENS_F[n]}`} onChange={setN} />
      <Dial label={S.labels.focal} value={focal} max={FOCALS.length - 1} text={`${FOCALS[focal]}mm`} onChange={setFocal} />
      <Dial label={S.labels.near} value={near} max={NEAR.length - 1} text={S.metres(NEAR[near])} onChange={setNear} />
      <Dial label={S.labels.back} value={back} max={BACK.length - 1} text={S.metres(BACK[back])} onChange={setBack} />
    </Shell>
  );
}

function Shutter() {
  const [s, setS] = useState(5);
  const [who, setWho] = useState<"stand" | "run">("run");
  const [hold, setHold] = useState<"hand" | "tripod">("hand");
  const t = 1 / SPEEDS[s];
  const motion = who === "run" ? motionOf(t, 2) : 0;
  const shake = hold === "hand" ? shakeOf(t, 75) : 0;
  const T = S.shutter;
  const reading = shake > SHARP && motion > SHARP ? T.both : shake > SHARP ? T.shake : motion > SHARP ? T.motion : T.sharp;
  return (
    <Shell
      kind="shutter"
      reading={reading}
      done={who === "run" && hold === "hand" && reading === T.sharp}
      screen={
        <Screen
          dep={`${s}/${who}/${hold}`}
          label={T.alt(reading)}
          paint={(a) => ({
            layer: streak(over(land(a, 1.4), streak(person(who === "run" ? a.run : a.stand, 0.82, 0.12), motion * H, 0)), shake * H * 0.8, shake * H * 0.6),
          })}
        />
      }
    >
      <div className="sm:col-span-2"><Dial label={S.labels.speed} value={s} max={SPEEDS.length - 1} text={S.seconds(speed(s))} onChange={setS} /></div>
      <Pick label={S.labels.subject} value={who} onChange={setWho} options={[{ value: "stand", label: T.stand }, { value: "run", label: T.run }]} />
      <Pick label={S.labels.hold} value={hold} onChange={setHold} options={[{ value: "hand", label: T.hand }, { value: "tripod", label: T.tripod }]} />
    </Shell>
  );
}

function White() {
  const [k, setK] = useState(5500);
  const [light, setLight] = useState<Light>("bulb");
  const shift = miredShift(LIGHTS[light], k);
  const T = S.white;
  const reading = Math.abs(shift) <= 12 ? T.neutral : shift > 0 ? T.warm : T.cool;
  return (
    <Shell
      kind="white"
      reading={reading}
      done={light === "bulb" && reading === T.neutral}
      screen={
        <Screen
          dep={`${k}/${light}`}
          label={T.alt(reading)}
          paint={(a) => ({ layer: over(land(a, 1.4), person(a.stand, 0.82, 0.12)), gains: whiteGains(LIGHTS[light], k) })}
        />
      }
    >
      <div className="sm:col-span-2"><Pick label={S.labels.light} value={light} onChange={setLight} options={(Object.keys(LIGHTS) as Light[]).map((v) => ({ value: v, label: T.lights[v] }))} /></div>
      <div className="sm:col-span-2"><Dial label={S.labels.kelvin} value={k} min={2500} max={9900} step={100} text={`${k}K`} onChange={setK} /></div>
    </Shell>
  );
}

const KINDS = { exposure: Exposure, blur: Blur, shutter: Shutter, white: White };

/** Phần "Thử ngay" của một bài: xoay thông số và thấy ảnh đổi, kèm một nhiệm vụ nhỏ. Không lưu gì, không bắt buộc. */
export function PhotoSim({ kind }: { kind: SimKind }) {
  const Kind = KINDS[kind];
  return <Kind />;
}
