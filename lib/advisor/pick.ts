/** Chọn combo theo quy tắc, không gọi AI: cùng đầu vào và đầu ra với askAdvisor, cùng câu trả lời thì luôn cùng kết quả. Chỉ server.
 * Bảng máy, ống theo tình huống và câu chữ ở data/advisor-rules.json; lợi ích khi lên mức tính từ chênh lệch thông số giữa hai bộ. */
import rules from "../../data/advisor-rules.json" with { type: "json" };
import { wiki } from "../../app/content.ts";
import { productIntro } from "../productIntros.ts";
import { productBySlug, products, type Product } from "../wiki.ts";
import { LEVELS, type Advice, type Level, type Tier } from "./advice.ts";
import { batteryOf, catalogItem, specsOf, takesLenses } from "./catalog.ts";
import { CARRY_LIMIT, covers, grams, mismatch } from "./check.ts";
import type { AdvisorRequest } from "./questions.ts";

type Job = keyof typeof rules.jobs;
type KitJob = keyof typeof rules.kits;
type Ladder = keyof typeof rules.ladders;
type Feature = keyof typeof rules.features;
type Mount = "aps-c" | "full-frame";
type Row = readonly [body: Product, lens: Product | undefined];
/** Một bộ dùng được: thân máy, mọi ống và phụ kiện (kể cả đồ đang có), và những món phải mua. */
type Kit = { body: Product; main?: Product; lenses: Product[]; acc: string[]; buy: string[] };

const ACC = rules.accessory as Record<string, { has: string[]; fits: string }>;
const RANK = rules.rank as Record<string, number>;
const COMPACT = rules.compactLens as unknown as Record<string, [number, number, number]>;
const SENSOR: Record<string, number> = { "1/2.3 inch": 0, "1.0 inch": 1, "aps-c": 2, "full-frame": 3 };
const JOB_OF_PAIN: Record<string, Job> = { noise: "fast", bokeh: "portrait", reach: "reach", wide: "wide", shake: "shake", sound: "sound", heavy: "light", blur: "fast" };
const JOB_OF_LOOK: Record<string, KitJob> = { bokeh: "portrait", scene: "wide", story: "allround", detail: "detail" };

const get = (slug: string): Product => {
  const p = productBySlug(slug);
  if (!p) throw new Error(`Tư vấn: không có ${slug}`);
  return p;
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));
const list = (xs: string[]) => xs.filter(Boolean).join(" và ");
const uniq = (xs: string[]) => [...new Set(xs)];
const num = (p: Product, k: string) => specsOf(p)[k] as number;
const isLens = (slug: string) => get(slug).kind === "lens";
const mountOf = (body: Product): Mount => (specsOf(body).sensorFormat === "aps-c" ? "aps-c" : "full-frame");
const flashOk = (body: Product) => takesLenses(body) && !rules.noFlash.includes(body.slug);
const spare = (body: Product) => {
  const slug = batteryOf(body)?.toLowerCase();
  return slug && catalogItem(slug) ? [slug] : [];
};

export function pickAdvice(req: AdvisorRequest): Advice {
  const { answers: a, owned } = req;
  const own = a.start[0] === "own";
  const have = new Set([...owned.body, ...owned.lens, ...owned.acc]);
  const video = a.medium[0] !== "photo";
  const dark = a.place.some((p) => p !== "sun");
  const limit = CARRY_LIMIT[a.carry[0]];
  const text = rules.text;

  const lookJob: KitJob = a.medium[0] === "video" ? (a.motion[0] === "still" ? "talk" : "vlog") : JOB_OF_LOOK[a.look[0]];
  const useJob = (): KitJob => {
    const use = a.use ?? [];
    if (use.includes("action")) return dark ? "stage" : "reach";
    if (use.includes("client")) return "event";
    if (use.includes("product")) return "detail";
    if (use.includes("content") && video) return a.motion[0] === "still" ? "talk" : "vlog";
    return lookJob;
  };

  const kit = (body: Product, extras: string[], lens?: Product): Kit => ({
    body,
    main: lens,
    lenses: [...(lens ? [lens] : []), ...extras.map(get).filter((p) => p.kind === "lens"), ...owned.lens.map(get)].filter((l) => covers(l, body)),
    acc: [...owned.acc, ...extras.filter((x) => !isLens(x))],
    buy: uniq([body.slug, ...(lens ? [lens.slug] : []), ...extras]).filter((x) => !have.has(x)),
  });

  /** Ba bộ trong bảng, đã đổi theo ảnh hay video, trong nhà hay ngoài trời. */
  const table = (job: KitJob): Row[] =>
    rules.kits[job][a.carry[0] as "day"].map(([b, l]) => {
      const lens = l && a.place.includes("indoor") ? ((rules.indoor as Record<string, string>)[l] ?? l) : l;
      let body = b;
      // Chỉ chụp ảnh hoặc chụp chủ thể chạy thì cần kính ngắm
      const finder = b === "zv-e10" && job !== "vlog" && job !== "talk" && (!video || a.motion[0] === "fast");
      if (finder && grams(get("a6400")) + (lens ? grams(get(lens)) : 0) <= limit) body = "a6400";
      if (b === "a7c-ii" && a.medium[0] === "video") body = "zv-e1";
      return [get(body), lens ? get(lens) : undefined] as const;
    });

  function newKits(job: KitJob): Kit[] {
    const allDay = job === "vlog" || (a.use ?? []).some((u) => u === "travel" || u === "client" || u === "action");
    let rows = table(job);
    if (own) {
      // Có thể đang có sẵn máy ống liền hoặc ống trong bảng: chỉ giữ các bộ mà phần phải mua khác nhau, thiếu thì lấy từ nhu cầu khác cùng mức cân nặng
      const free = [...rows, ...(["portrait", "vlog", "wide", "allround"] as const).flatMap(table)].filter(([b]) => !have.has(b.slug));
      const toBuy = ([b, l]: Row) => (l && !have.has(l.slug) ? `${b.slug} ${l.slug}` : b.slug);
      rows = free.filter((r, i) => free.findIndex((o) => toBuy(o) === toBuy(r)) === i).slice(0, 3).sort((x, y) => (RANK[x[0].slug] ?? 0) - (RANK[y[0].slug] ?? 0));
    }
    return rows.map(([body, lens], i) => {
      const extras: string[] = [];
      if (i > 0 && lens) {
        if (video && (job === "vlog" || job === "talk" || a.use?.includes("content"))) extras.push(i === 1 ? "ecm-m1" : "ecm-w3s");
        if (job === "event" && a.medium[0] !== "video" && flashOk(body)) extras.push("hvl-f46rma");
        if (job === "vlog") extras.push("gp-vpt2bt");
      }
      if (i > 0 && allDay) extras.push(...spare(body));
      return kit(body, extras, lens);
    });
  }

  /** Món mua thêm cho một thân máy, theo thứ tự nên mua. Đã có món nào trong thang thì chỉ xét các món phía sau. */
  function addOns(job: Job, body: Product): string[] {
    const key: Ladder = job === "reach" && dark ? "stage" : job in rules.ladders ? (job as Ladder) : job === "event" ? "allround" : "wide";
    let steps = rules.ladders[key][mountOf(body)];
    if (key === "portrait" && a.place.includes("indoor") && mountOf(body) === "aps-c") steps = [steps[1], steps[0], ...steps.slice(2)];
    const after = steps.findLastIndex((s) => have.has(s)) + 1;
    const usable = steps.slice(after).filter((s) => !have.has(s) && !mismatch(get(s), body));
    // Bộ đang dùng có thể đã nặng hơn mức muốn mang: khi đó vẫn giữ món nhẹ nhất trong thang
    const light = usable.filter((s) => !isLens(s) || grams(body) + grams(get(s)) <= limit);
    return light.length ? light : usable.slice(0, 1);
  }

  /** Món phụ mà khách chưa có, món hay dùng đứng trước. Cuối danh sách là mọi ống lắp được, nhẹ trước, để người có nhiều đồ vẫn còn gợi ý. */
  const leftovers = (body: Product) => uniq([
    ...spare(body), "sf-m", "gp-vpt2bt", "sf-uz", "sf-mt",
    ...products().filter((p) => p.kind === "lens" && catalogItem(p.slug)).sort((x, y) => grams(x) - grams(y)).map((p) => p.slug),
  ]).filter((s) => !have.has(s) && !mismatch(get(s), body) && (get(s).group !== "flash" || flashOk(body)));

  function ownKits(body: Product, job: Job): Kit[] {
    // Có máy mà chưa có ống nào lắp được: mức nào chưa có ống thì kèm một ống đa dụng
    const first = owned.lens.some((l) => covers(get(l), body)) ? undefined : addOns("allround", body)[0];
    const make = (xs: string[]) => {
      const lens = xs.find(isLens) ?? first;
      return kit(body, xs.filter((x) => x !== lens), lens ? get(lens) : undefined);
    };
    const pain2 = a.pain[1] && a.pain[1] !== "color" ? JOB_OF_PAIN[a.pain[1]] : undefined;
    const main = addOns(job, body);
    const side = pain2 && pain2 !== job ? addOns(pain2, body).slice(0, 1).filter((x) => !main.includes(x)) : [];
    const extra = uniq([
      ...side,
      ...((job === "fast" || job === "portrait") && dark && a.medium[0] !== "video" && flashOk(body) ? ["hvl-f28rma"] : []),
      ...(video ? [job === "shake" ? "ecm-g1" : "ecm-m1"] : []),
      ...addOns(lookJob, body).slice(0, 1),
      ...leftovers(body),
    ]).filter((x) => !have.has(x) && !main.includes(x) && x !== first);
    const good = main[0] ?? extra.shift()!;
    // Món bậc trên cùng loại thì thay cho món ở mức Đủ dùng, miễn là hơn thật; không thì giữ món đó và thêm món khác
    const gains = (from: string[], to: string[]) => differences(make(from), make(to), [], video).length > 0;
    const swap = main.slice(1).map((x) => [...(isLens(good) === isLens(x) ? [] : [good]), x]).find((xs) => gains([good], xs));
    const better = swap ?? [good, extra.shift()!];
    if (swap && side.length) better.push(extra.shift()!);

    const rank = RANK[body.slug] ?? 99;
    const bodies: Row[] = job === "sound" ? []
      : job === "light" ? rules.lighter.map(([b, l]) => [get(b), l ? get(l) : undefined] as const).filter(([b]) => grams(b) <= grams(body) - 60)
      : table(upgradeJob(job)).reverse().filter(([b]) => takesLenses(b) && (RANK[b.slug] ?? 0) > rank);
    const up = bodies.find(([b, l]) => !have.has(b.slug) && grams(b) + (l ? grams(l) : 0) <= limit);
    const carryOver = (to: Product) => better.filter((x) => !isLens(x) && get(x).group !== "battery" && !mismatch(get(x), to) && (get(x).group !== "flash" || flashOk(to)));
    const best = up ? kit(up[0], takesLenses(up[0]) ? carryOver(up[0]) : [], up[1])
      : make(main.slice(1).filter((x) => !better.includes(x)).map((x) => [x, ...better.filter((y) => isLens(x) !== isLens(y))]).find((xs) => gains(better, xs))
        ?? [...better, extra.find((x) => !isLens(x) || !better.some(isLens)) ?? extra[0]]);
    return [make([good]), make(better), best];
  }
  const upgradeJob = (job: Job): KitJob =>
    job === "reach" ? (dark ? "stage" : "reach")
      : job === "shake" ? "vlog"
      : job === "fast" ? (a.place.includes("stage") ? "event" : "portrait")
      : job in rules.kits ? (job as KitJob) : lookJob;

  // Nhiều máy thì tư vấn cho máy thay ống đời cao nhất; chỉ có máy ống liền thì chọn bộ mới
  const mine = own ? owned.body.map(get).filter(takesLenses).sort((x, y) => (RANK[y.slug] ?? 99) - (RANK[x.slug] ?? 99))[0] : undefined;
  const pain = a.pain?.find((p) => p !== "color");
  const painJob = pain ? JOB_OF_PAIN[pain] : undefined;
  const job: Job = mine ? (painJob === "reach" && dark ? "stage" : (painJob ?? lookJob))
    : !own ? useJob()
    : painJob === "sound" ? "vlog"
    : painJob ? upgradeJob(painJob) : lookJob;
  const kits = mine ? ownKits(mine, job) : newKits(job as KitJob);
  const J = rules.jobs[job];

  const before = mine && owned.lens.length ? kit(mine, []) : null;
  const steps = kits.map((k, i) => differences(i ? kits[i - 1] : before, k, J.order, video));
  const names = wiki.advisor.result.tiers;

  const fits = (slug: string, k: Kit): string => {
    const p = get(slug);
    if (p.kind === "accessory") return (ACC[slug] ?? ACC[p.group === "battery" ? "battery" : "sf-m"]).fits;
    if (p.kind === "lens") return rules.jobs[lensJob(slug, job)].lens;
    if (rules.ai.includes(slug) && a.motion[0] !== "still") return fill(text.moving, { motion: text.motion[a.motion[0] as "walk"] });
    const g = grams(p) + (k.main ? grams(k.main) : 0);
    return Number.isFinite(limit) && g <= limit ? fill(k.main ? text.weight : text.weightCompact, { g }) : J.body;
  };

  const tiers = Object.fromEntries(LEVELS.map((level, i) => {
    const k = kits[i];
    const next = steps[i + 1];
    const tier: Tier = {
      summary: i === 0
        ? fill(mine ? text.goodOwn : text.goodNew, { body: mine?.name ?? "", n: k.buy.length, goal: J.goal })
        : steps[i].length ? fill(text.above, { level: names[LEVELS[i - 1]], short: list(steps[i].slice(0, 2).map((d) => d.short)) }) : fill(text.aboveSame, { goal: J.goal }),
      body: k.body.slug,
      items: k.buy.map((slug) => ({ slug, does: productIntro(slug)?.best ?? get(slug).name, fits: fits(slug, k) })),
      gain: i === 0 ? J.good : steps[i].slice(0, 3).map((d) => d.gain).join(" ") || text.gainSame,
      stopIf: !next ? text.stopBest : next.length ? next[0].stop : text.stopSame,
    };
    return [level, tier];
  })) as Record<Level, Tier>;

  const pick: Level = a.pace[0] === "once" ? "better" : "good";
  const picked = kits[LEVELS.indexOf(pick)];
  const settings = own && a.pain.every((p) => p === "blur" || p === "color") ? (a.pain as ("blur" | "color")[]) : [];
  const say = (group: "use" | "pain" | "medium" | "place") => list((a[group] ?? []).map((x) => (rules.say[group] as Record<string, string>)[x]));
  const look = [rules.say.look[a.look[0] as "bokeh"], rules.say.tone[a.tone[0] as "warm"]].filter(Boolean).join(", ");

  return {
    need: `${fill(own ? text.needOwn : text.needNew, { use: say("use"), pain: say("pain"), medium: say("medium"), place: say("place") })} ${fill(text.needLook, { look })}`,
    wait: settings.length ? settings.map((p) => rules.wait[p].why).join(" ") : null,
    tiers,
    pick,
    pickWhy: rules.pickWhy[mine && a.pace[0] === "try" ? "tryOwn" : (a.pace[0] as "once")],
    next: nextItem(picked),
    recipe: rules.noRecipe.includes(picked.body.slug) ? null : rules.recipes[a.tone[0] as "warm"],
    lessons: (settings.length ? uniq(settings.flatMap((p) => rules.wait[p].lessons)) : J.lessons).slice(0, 3),
  };

  function nextItem({ body, buy }: Kit): Advice["next"] {
    const free = (s: string) => !have.has(s) && !buy.includes(s);
    const lens = takesLenses(body) ? addOns(J.nextJob as Job, body).find((s) => free(s) && (!isLens(s) || grams(body) + grams(get(s)) <= limit)) : undefined;
    if (lens) return { slug: lens, why: J.nextWhy };
    const slug = [
      ...(video && takesLenses(body) ? ["ecm-m1"] : []),
      ...(!video && dark && flashOk(body) ? ["hvl-f28rma"] : []),
      ...leftovers(body),
    ].find(free)!;
    const group = get(slug).group;
    return { slug, why: (text.nextAccessory as Record<string, string>)[group] ?? text.nextAccessory.card };
  }
}

/** Ống thuộc nhu cầu nào, để nói đúng lý do: ưu tiên nhu cầu chính, không có trong đó thì tìm nhu cầu khác. */
function lensJob(slug: string, job: Job): Job {
  const same = [slug, ...Object.entries(rules.indoor).filter(([, to]) => to === slug).map(([from]) => from)];
  const inJob = (j: string) => {
    const kits = Object.values((rules.kits as Record<string, Record<string, string[][]>>)[j] ?? {}).flat(2);
    const ladder = Object.values((rules.ladders as Record<string, Record<Mount, string[]>>)[j] ?? {}).flat();
    return same.some((s) => kits.includes(s) || ladder.includes(s));
  };
  return inJob(job) ? job : ((["portrait", "wide", "reach", "detail", "allround", "stage", "fast", "light"] as Job[]).find(inJob) ?? job);
}

type Difference = { short: string; gain: string; stop: string };

/** Bộ sau làm được gì hơn bộ trước, tính từ thông số trong danh mục, xếp theo thứ tự quan trọng của nhu cầu. */
function differences(from: Kit | null, to: Kit, order: string[], video: boolean): Difference[] {
  if (!from) return [];
  const found = new Map<Feature, Record<string, number>>();
  const s = (k: Kit) => specsOf(k.body);
  const sensor = (k: Kit) => SENSOR[String(s(k).sensorFormat)] ?? 2;
  const fps = (k: Kit) => Math.max(0, ...((s(k).video4k as number[] | undefined) ?? []));
  // Tiêu cự quy đổi full-frame và khẩu độ lớn nhất, gộp mọi ống trong bộ
  const optics = (k: Kit) => {
    if (!takesLenses(k.body)) {
      const c = COMPACT[k.body.slug];
      return c && { min: c[0], max: c[1], f: c[2] };
    }
    if (!k.lenses.length) return undefined;
    const crop = mountOf(k.body) === "aps-c" ? 1.5 : 1;
    return {
      min: Math.min(...k.lenses.map((l) => num(l, "focalMin"))) * crop,
      max: Math.max(...k.lenses.map((l) => num(l, "focalMax"))) * crop,
      f: Math.min(...k.lenses.map((l) => parseFloat(String(specsOf(l).apertureMax)))),
    };
  };
  if (sensor(to) > sensor(from)) found.set("sensor", {});
  if (rules.ai.includes(to.body.slug) && !rules.ai.includes(from.body.slug)) found.set("ai", {});
  for (const f of ["tracking", "burst"] as const) if (rules[f].includes(to.body.slug) && !rules[f].includes(from.body.slug)) found.set(f, {});
  if (s(to).stabilization === "ibis" && s(from).stabilization && s(from).stabilization !== "ibis") found.set("ibis", {});
  if (video && fps(from) && fps(to) >= fps(from) * 2) found.set("slow", {});
  if (takesLenses(to.body) && !takesLenses(from.body)) found.set("swap", {});
  if (num(to.body, "megapixels") >= num(from.body, "megapixels") * 1.35) found.set("pixels", { mp: num(to.body, "megapixels") });
  if (batteryOf(from.body) === "NP-FW50" && batteryOf(to.body) === "NP-FZ100") found.set("power", {});
  const lighter = grams(from.body) - grams(to.body);
  if (grams(to.body) && lighter >= 60) found.set("lighter", { g: Math.round(lighter / 10) * 10 });
  const [x, y] = [optics(from), optics(to)];
  if (x && y) {
    if (x.f / y.f >= 1.25) found.set("bright", {});
    if (y.max >= 130 && y.max / x.max >= 1.3) found.set("tele", { mm: Math.round(y.max) });
    if (y.min / x.min <= 0.85) found.set("wide", { mm: Math.round(y.min) });
  }
  const macro = (k: Kit) => k.lenses.some((l) => l.slug.includes("macro"));
  if (macro(to) && !macro(from)) found.set("macro", {});
  const has = (k: Kit) => new Set(k.acc.flatMap((slug) => ACC[slug]?.has ?? (get(slug).group === "battery" ? ["battery"] : get(slug).group === "memory-card" ? ["card"] : [])));
  const old = has(from);
  for (const f of has(to)) if (!old.has(f)) found.set(f as Feature, {});
  // Micro không dây đã gồm phần "tiếng rõ hơn", không kể hai lần
  if (found.has("wireless") || found.has("micModes")) found.delete("mic");
  if (found.has("wireless")) found.delete("micModes");

  const at = (f: Feature) => (order.includes(f) ? order.indexOf(f) : 50 + Object.keys(rules.features).indexOf(f));
  return [...found].sort(([p], [q]) => at(p) - at(q)).map(([f, v]) => ({ short: rules.features[f].short, gain: fill(rules.features[f].gain, v), stop: rules.features[f].stop }));
}
