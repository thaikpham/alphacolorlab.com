/** Chọn combo theo quy tắc, không gọi AI: cùng đầu vào và đầu ra với askAdvisor, cùng câu trả lời thì luôn cùng kết quả. Chỉ server.
 * Nhu cầu chính lấy từ kits.ts; máy và ống do score.ts chấm trên toàn bộ Product Wiki; phụ kiện và câu chữ ở data/advisor-rules.json; lợi ích khi lên mức tính từ chênh lệch thông số giữa hai bộ. */
import rules from "../../data/advisor-rules.json" with { type: "json" };
import { wiki } from "../../app/content.ts";
import { productIntro } from "../productIntros.ts";
import { productBySlug, products, type Product } from "../wiki.ts";
import { rangeOf, STRETCH } from "./budget.ts";
import { LEVELS, type Advice, type Level, type Tier } from "./advice.ts";
import { cameraFacts } from "./cameras.ts";
import { batteryOf, catalogItem, specsOf, takesLenses } from "./catalog.ts";
import { covers, grams, mismatch, weightLimit } from "./check.ts";
import { priceOf, setPrice, totalOf, withPrices } from "./prices.ts";
import { isVideo, jobOf, painsOf, videoOnly, type KitJob, type Rung } from "./kits.ts";
import type { AdvisorRequest, Answers } from "./questions.ts";
import { kitsOf, lensesFor, lensLadder, threeKits } from "./score.ts";

type Job = keyof typeof rules.jobs;
type Feature = keyof typeof rules.features;
type Row = readonly [body: Product, lens: Product | undefined];
/** Một bộ dùng được: thân máy, mọi ống và phụ kiện (kể cả đồ đang có), và những món phải mua. */
type Kit = { body: Product; main?: Product; lenses: Product[]; acc: string[]; buy: string[] };

const ACC = rules.accessory as Record<string, { has: string[]; fits: string }>;
/** Ống nhẹ từ mức này trở xuống mới đáng kể là gọn. */
const SMALL_LENS = 250;
/** Món làm cùng việc, tốt trước rẻ sau: khoảng đầu tư không đủ cho món tốt thì lấy món rẻ hơn. */
const CHEAPER: Record<string, string> = { "ecm-m1": "ecm-g1", "ecm-w3s": "ecm-g1", "hvl-f46rma": "hvl-f28rma" };
const JOB_OF_PAIN: Record<string, Job> = { noise: "fast", bokeh: "portrait", reach: "reach", wide: "wide", shake: "shake", sound: "sound", heavy: "light", blur: "fast" };

const get = (slug: string): Product => {
  const p = productBySlug(slug);
  if (!p) throw new Error(`Tư vấn: không có ${slug}`);
  return p;
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));
const list = (xs: string[]) => xs.filter(Boolean).join(" và ");
const uniq = (xs: string[]) => [...new Set(xs)];
const num = (p: Product, k: string) => specsOf(p)[k] as number;
const aperture = (l: Product) => parseFloat(String(specsOf(l).apertureMax));
const isLens = (slug: string) => get(slug).kind === "lens";
const rankOf = (body: Product) => cameraFacts(body.slug).lv;
const hasAi = (slug: string) => cameraFacts(slug).af === 3;
const flashOk = (body: Product) => takesLenses(body) && !rules.noFlash.includes(body.slug);
const spare = (body: Product) => {
  const slug = batteryOf(body)?.toLowerCase();
  return slug && catalogItem(slug) ? [slug] : [];
};

export function pickAdvice(req: AdvisorRequest): Advice {
  const { answers: a, owned } = req;
  const own = a.start[0] === "own";
  const have = new Set([...owned.body, ...owned.lens, ...owned.acc]);
  const video = isVideo(a);
  const pains = painsOf(a);
  const dark = pains.includes("noise") || ["stage", "client"].includes(a.use?.[0]);
  const limit = weightLimit(a);
  const text = rules.text;
  const lookJob = jobOf(a);
  const range = rangeOf(a);
  /** Triệu đồng tối đa của từng mức; khách chưa chắc thì không giới hạn ở đây. */
  const caps = range ? [range[1], range[1], range[1] * STRETCH] : [Infinity, Infinity, Infinity];
  const cost = (slugs: string[]) => totalOf(uniq(slugs).filter((s) => !have.has(s))) / 1e6;
  const row = ([b, l]: Rung): Row => [get(b), l ? get(l) : undefined];

  /** Mức trên có điều hơn thật so với mức dưới, chưa kể phụ kiện. */
  const better = (from: Rung, to: Rung) => {
    const [x, y] = [from, to].map((r): Kit => { const [body, lens] = row(r); return { body, main: lens, lenses: lens ? [lens] : [], acc: [], buy: [] }; });
    return differences(x, y, [], video, videoOnly(a)).length > 0;
  };

  const kit = (body: Product, extras: string[], lens?: Product): Kit => ({
    body,
    main: lens,
    lenses: [...(lens ? [lens] : []), ...extras.map(get).filter((p) => p.kind === "lens"), ...owned.lens.map(get)].filter((l) => covers(l, body)),
    acc: [...owned.acc, ...extras.filter((x) => !isLens(x))],
    buy: uniq([body.slug, ...(lens ? [lens.slug] : []), ...extras]).filter((x) => !have.has(x)),
  });

  /** Giá thân máy, triệu đồng. */
  const worth = (body: Product) => (priceOf(body.slug) ?? Infinity) / 1e6;

  function newKits(job: KitJob): Kit[] {
    const allDay = job === "vlog" || ["travel", "client", "stage", "wild"].includes(a.use?.[0]);
    const filming = job === "vlog" || job === "talk" || job === "film" || videoOnly(a);
    const flash = job === "event" && !videoOnly(a);
    // Phụ kiện không thể thiếu cũng nằm trong khoảng đầu tư, nên để dành tiền trước khi chọn máy và ống
    const must = (pains.includes("shake") ? cost(["gp-vpt2bt"]) : 0), mic = cost(["ecm-g1"]);
    const reserve = range ? [must + (pains.includes("sound") ? mic : 0), ...[1, 1].map(() => must + (filming ? mic : 0) + (flash ? cost(["hvl-f28rma"]) : 0))] : undefined;
    let rows = threeKits(job, a, better, own ? owned.body : [], reserve).map(row);
    if (own && rows.length < 3) {
      // Ít máy hợp hơn ba bộ (đã có sẵn vài máy, hoặc vấn đề hẹp) thì lấy thêm từ nhu cầu gần nhất
      for (const j of ["allround", "portrait", "vlog"] as const) if (rows.length < 3) rows = threeKits(j, a, better, owned.body).map(row);
    }
    let before: string[] = [];
    return rows.map(([body, lens], i) => {
      const extras: string[] = [], set = [body.slug, ...(lens ? [lens.slug] : [])];
      /** Thêm món nếu còn trong khoảng đầu tư, không thì món rẻ hơn cùng việc. Mức dưới đã có thì mức trên luôn có. */
      const add = (slug: string, always = false) => {
        const kind = get(slug).group, held = before.some((x) => get(x).group === kind);
        const x = [slug, CHEAPER[slug]].find((y) => y && cost([...set, ...extras, y]) <= caps[i]) ?? (always || held ? (CHEAPER[slug] ?? slug) : undefined);
        if (x) extras.push(x);
      };
      // Tiếng kém hoặc rung tay thì có món chữa ngay từ mức đầu
      const micOk = cameraFacts(body.slug).mic;
      if (i === 0 && pains.includes("sound") && micOk) add("ecm-g1", true);
      if (i > 0 && lens && filming) add(i === 1 ? "ecm-m1" : "ecm-w3s", pains.includes("sound"));
      if (i > 0 && lens && flash && flashOk(body)) add("hvl-f46rma");
      if (pains.includes("shake")) add("gp-vpt2bt", true);
      else if (i > 0 && job === "vlog") add("gp-vpt2bt");
      if (i > 0 && allDay) spare(body).forEach((x) => add(x));
      before = [...extras];
      // Khảo sát ở cửa hàng: người mua máy đầu tiên thường phải mua thêm thẻ nhớ.
      if (a.start[0] === "phone") extras.push("sf-m");
      return kit(body, extras, lens);
    });
  }

  /** Món mua thêm cho một thân máy, theo thứ tự nên mua. Ống lấy từ mọi ống lắp được, chỉ xét ống hợp việc này hơn hẳn ống đã có. */
  function addOns(job: Job, body: Product): string[] {
    const affordable = own && range ? caps[2] : Infinity;
    const extra = ((rules.addOns as Record<string, string[]>)[job] ?? []).filter((s) => !have.has(s) && cost([s]) <= affordable);
    if (job === "sound" || !takesLenses(body)) return extra.filter((s) => !mismatch(get(s), body));
    const picks = job === "light" ? lensesFor(body, "allround", { ...a, worry: ["bulky"] }).filter((l) => grams(get(l.slug)) <= SMALL_LENS)
      : lensesFor(body, job === "shake" ? "vlog" : job === "reach" && dark ? "stage" : job, a);
    const best = job === "light" ? -Infinity : Math.max(-Infinity, ...picks.filter((l) => have.has(l.slug)).map((l) => l.fit));
    const fresh = picks.filter((l) => !have.has(l.slug) && l.fit > best + 0.5 && l.cost < Infinity);
    // Ống vừa tầm với máy: không đắt hơn hẳn thân máy, và nằm trong khoảng đầu tư
    const limitCost = Math.min(affordable, Math.max(13, 1.2 * worth(body)));
    const near = fresh.filter((l) => l.cost <= limitCost);
    // Bộ đang dùng có thể đã nặng hơn mức muốn mang: khi đó vẫn giữ một ống nhẹ nhất
    const pool = near.length ? near : [...fresh].sort((x, y) => x.cost - y.cost).slice(0, 3);
    const light = pool.filter((l) => grams(body) + grams(get(l.slug)) <= limit);
    return [...extra, ...(light.length ? lensLadder(light, own && range && range[1] < Infinity ? range[1] * 0.35 : 0) : lensLadder([...pool].sort((x, y) => grams(get(x.slug)) - grams(get(y.slug))).slice(0, 1)))];
  }

  /** Món phụ mà khách chưa có, món hay dùng đứng trước. Cuối danh sách là mọi ống lắp được, nhẹ trước, để người có nhiều đồ vẫn còn gợi ý. */
  const leftovers = (body: Product) => uniq([
    ...spare(body), "sf-m", "gp-vpt2bt", "sf-uz", "sf-mt",
    ...products().filter((p) => p.kind === "lens" && catalogItem(p.slug) && priceOf(p.slug)).sort((x, y) => grams(x) - grams(y)).map((p) => p.slug),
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
      ...((job === "fast" || job === "portrait") && dark && !videoOnly(a) && flashOk(body) ? ["hvl-f28rma"] : []),
      ...(video ? [job === "shake" || (range && range[1] <= 25) ? "ecm-g1" : "ecm-m1"] : []),
      ...dreams(body).slice(0, 1),
      ...addOns(lookJob, body).slice(0, 1),
      ...leftovers(body),
    ]).filter((x) => !have.has(x) && !main.includes(x) && x !== first);
    /** Món phụ đầu tiên còn vừa khoảng đầu tư; không món nào vừa thì món rẻ nhất. */
    const take = (with_: string[], cap: number) => {
      const sold = extra.filter((e) => priceOf(e));
      const x = sold.find((e) => cost([...with_, e]) <= cap) ?? sold.sort((p, q) => cost([p]) - cost([q])).find((e) => cost([...with_, e]) <= cap * STRETCH) ?? extra.find((e) => !priceOf(e)) ?? sold[0] ?? extra[0];
      extra.splice(extra.indexOf(x), 1);
      return x;
    };
    const good = main[0] ?? take([], caps[0]);
    // Món bậc trên cùng loại thì thay cho món ở mức Đủ dùng, miễn là hơn thật; không thì giữ món đó và thêm món khác
    const gains = (from: string[], to: string[]) => differences(make(from), make(to), [], video).length > 0;
    const swap = main.slice(1).map((x) => [...(isLens(good) === isLens(x) ? [] : [good]), x]).find((xs) => cost(xs) <= caps[1] && gains([good], xs));
    const better = swap ?? [good, take([good], caps[1])];
    if (swap && side.length && cost([...swap, extra[0]]) <= caps[1]) better.push(extra.shift()!);

    const bodies: Row[] = job === "sound" ? []
      : job === "light" ? kitsOf("allround", { ...a, worry: ["bulky"] }).filter((k) => grams(get(k.body)) <= grams(body) - 60 && rankOf(get(k.body)) >= 3).slice(0, 1).map((k) => row(k.lens ? [k.body, k.lens] : [k.body]))
      : higher(upgradeJob(job), body);
    const carryOver = (to: Product) => better.filter((x) => !isLens(x) && get(x).group !== "battery" && !mismatch(get(x), to) && (get(x).group !== "flash" || flashOk(to)));
    const ups = bodies.filter(([b, l]) => !have.has(b.slug) && grams(b) + (l ? grams(l) : 0) <= limit)
      // Mua riêng thân máy để dùng tiếp ống đang có thì vẫn mua thêm ống ở mức Tốt hơn nếu còn vừa khoảng đầu tư
      .map(([b, l]) => { const lens = l ? [] : better.filter((x) => isLens(x) && covers(get(x), b)); return kit(b, takesLenses(b) ? [...(cost([b.slug, ...lens]) <= caps[2] ? lens : []), ...carryOver(b)] : [], l); })
      .map((k) => (cost(k.buy) <= caps[2] ? k : kit(k.body, k.buy.filter((x) => isLens(x) && x !== k.main?.slug), k.main)))
      .filter((k) => cost(k.buy) <= caps[2]);
    // Đổi máy thì phải hơn thật ở thân máy, không chỉ khác tên, và không mất điều khách đang cần
    const far = Math.max(0, ...better.filter(isLens).map((x) => num(get(x), "focalMax")));
    // Đang cần ống sáng thì bộ mới cũng phải có ống sáng
    const open = (xs: Product[]) => Math.min(...xs.map(aperture)), bright = open(better.filter(isLens).map(get));
    const keeps = (k: Kit) => ((job !== "fast" && job !== "portrait") || !Number.isFinite(bright) || open(k.lenses) <= bright * 1.3) && ((job !== "reach" && job !== "stage") || Math.max(0, ...k.lenses.map((l) => num(l, "focalMax"))) >= far);
    const real = ups.filter((k) => keeps(k) && differences({ ...k, body }, k, [], video, videoOnly(a)).length > 0);
    const up = (job === "shake" ? real.find((k) => cameraFacts(k.body.slug).stab === "ibis") : undefined) ?? real[0];
    // Khoảng đầu tư lớn so với máy đang có: đổi máy từ mức giữa, không dồn tiền vào ống cho máy cũ
    const big = range && (range[1] === Infinity || range[0] >= 0.6 * worth(body)) ? real.filter((k) => cost(k.buy) <= Math.min(caps[1], 160)).sort((x, y) => cost(y.buy) - cost(x.buy))[0] : undefined;
    const bigger = big && real.filter((k) => cost(k.buy) > cost(big.buy)).find((k) => differences(big, k, [], video, videoOnly(a)).length > 0);
    if (big && bigger) return [make([good]), big, bigger];
    const best = (up && cost(up.buy) > cost(better) ? up : real.find((k) => cost(k.buy) > cost(better))) ?? make(main.slice(1).filter((x) => !better.includes(x)).map((x) => [x, ...better.filter((y) => isLens(x) !== isLens(y))]).find((xs) => cost(xs) <= caps[2] && gains(better, xs))
        ?? [...better, extra.find((x) => (!isLens(x) || !better.some(isLens)) && cost([...better, x]) <= caps[2]) ?? take(better, caps[2])]);
    const three = [make([good]), make(better), best];
    // Túi đồ đã gần đủ thì hai mức có thể trùng món: mức sau thêm món phụ còn thiếu
    const same = (x: Kit, y: Kit) => [...x.buy].sort().join() === [...y.buy].sort().join();
    for (const i of [1, 2]) for (const x of leftovers(three[i].body).filter((s) => !isLens(s))) {
      if (!three.slice(0, i).some((k) => same(k, three[i]))) break;
      if (!three[i].buy.includes(x)) three[i] = { ...three[i], acc: [...three[i].acc, x], buy: [...three[i].buy, x] };
    }
    return three;
  }

  /** Các bộ có thân máy bậc cao hơn máy đang có, đáng nhất ở từng bậc. Mua để kiếm tiền thì xét từ bộ cao nhất, còn lại từ bộ vừa sức. */
  function higher(job: KitJob, body: Product): Row[] {
    const all = kitsOf(job, a).filter((k) => k.lens && !have.has(k.body) && rankOf(get(k.body)) >= rankOf(body) + (rankOf(body) < 9 ? 2 : 1));
    // Ống đang có lắp được thì mua riêng thân máy khi cả bộ vượt khoảng đầu tư
    const alone = all.filter((k) => owned.lens.some((l) => covers(get(l), get(k.body)))).map((k) => ({ body: k.body, lens: undefined, cost: (setPrice(k.body) ?? Infinity) / 1e6 }));
    const steps = !range ? [60, 90, 130, 200, Infinity] : range[1] === Infinity ? [130, 200, Infinity] : [0.6, 1, STRETCH].map((x) => x * range[1]);
    const up = steps.flatMap((cap) => (all.find((k) => k.cost <= cap) ?? alone.find((k) => k.cost <= cap)) ?? []).map((k) => row(k.lens ? [k.body, k.lens] : [k.body]));
    return a.pace[0] === "work" ? up.reverse() : up;
  }
  const upgradeJob = (job: Job): KitJob =>
    job === "reach" && dark ? "stage" : job === "shake" ? "vlog" : job === "fast" && pains.includes("bokeh") ? "portrait" : job === "light" || job === "sound" ? lookJob : job;

  /** Món mở ra điều khách muốn thử sau này. */
  function dreams(body: Product): string[] {
    const want = rules.dream[a.dream[0] as "wide"].job;
    if (want === "flash") return flashOk(body) ? ["hvl-f28rma", "hvl-f46rma"].filter((s) => !have.has(s)) : [];
    return want === "sound" ? addOns("sound", body).filter((s) => !isLens(s)) : takesLenses(body) ? (want === "reach" ? farther(body) : addOns(want as Job, body)) : [];
  }
  /** Ở đầu xa vẫn mở được F4 hoặc sáng hơn. */
  const isBright = (l: Product) => Number(String(specsOf(l).apertureMax).match(/[\d.]+/g)!.at(-1)) <= 4;
  /** Ống kéo được từ 200 mm trở lên. Chụp chỗ tối thì ưu tiên ống sáng hơn. */
  const farther = (body: Product) => uniq([...(dark ? lensesFor(body, "stage", a).filter((l) => l.cost <= Math.max(60, worth(body)) && isBright(get(l.slug))).map((l) => l.slug) : []), ...lensLadder(lensesFor(body, "reach", a).filter((l) => l.cost < Infinity && !have.has(l.slug) && grams(body) + grams(get(l.slug)) <= limit))])
    .filter((s) => isLens(s) && num(get(s), "focalMax") >= 200 && !have.has(s));

  // Nhiều máy thì tư vấn cho máy thay ống đời cao nhất; chỉ có máy ống liền thì chọn bộ mới
  const mine = own ? owned.body.map(get).filter(takesLenses).sort((x, y) => rankOf(y) - rankOf(x))[0] : undefined;
  const pain = a.pain?.find((p) => p !== "color");
  const painJob = pain ? JOB_OF_PAIN[pain] : undefined;
  const job: Job = mine ? (painJob === "reach" && dark ? "stage" : (painJob ?? lookJob))
    : !own ? lookJob
    : painJob === "sound" ? "vlog"
    : lookJob;
  const kits = mine ? ownKits(mine, job) : newKits(job as KitJob);
  const J = rules.jobs[job];

  const before = mine && owned.lens.length ? kit(mine, []) : null;
  const steps = kits.map((k, i) => differences(i ? kits[i - 1] : before, k, J.order, video, videoOnly(a)));
  const names = wiki.advisor.result.tiers;

  const fits = (slug: string, k: Kit): string => {
    const p = get(slug);
    if (slug === "sf-m" && a.start[0] === "phone") return text.firstCard;
    if (p.kind === "accessory") return (ACC[slug] ?? ACC[p.group === "battery" ? "battery" : "sf-m"]).fits;
    if (p.kind === "lens") return rules.jobs[lensJob(slug, job, k.body, a)].lens;
    if (p.kind === "camera" && hasAi(slug) && (pains.includes("blur") || ["kids", "stage", "wild"].includes(a.use?.[0]))) return text.moving;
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
      gain: i === 0 ? [J.good, a.start[0] === "phone" && "phone" in J ? J.phone : ""].filter(Boolean).join(" ") : steps[i].slice(0, 3).map((d) => d.gain).join(" ") || text.gainSame,
      stopIf: !next ? text.stopBest : next.length ? next[0].stop : text.stopSame,
    };
    return [level, tier];
  })) as Record<Level, Tier>;

  const small = a.worry[0] === "dust" && a.pace[0] !== "work";
  const want: Level = !small && (a.pace[0] === "once" || a.pace[0] === "work") ? "better" : "good";
  // Mức nên mua nằm trong khoảng đầu tư đã chọn; không bộ nào vừa khoảng thì là bộ gần nhất
  const pick: Level = want === "better" && cost(kits[1].buy) > caps[1] ? "good" : want;
  const picked = kits[LEVELS.indexOf(pick)];
  const settings = own && a.pain.every((p) => p === "blur" || p === "color") ? (a.pain as ("blur" | "color")[]) : [];
  const say = (group: "use" | "pain" | "medium", ids: string[] = []) => list(ids.map((x) => (rules.say[group] as Record<string, string>)[x]));
  const look = [rules.say.look[a.look?.[0] as "bokeh"], rules.say.tone[a.tone[0] as "warm"]].filter(Boolean).join(", ");
  const need = own ? text.needOwn : a.use[0] === "content" ? text.needContent : text.needNew;

  return withPrices({
    need: [fill(need, { use: say("use", a.use), pain: say("pain", pains), medium: say("medium", a.medium) }), look && fill(text.needLook, { look })].filter(Boolean).join(" "),
    wait: settings.length ? settings.map((p) => rules.wait[p].why).join(" ") : null,
    tiers,
    pick,
    pickWhy: pick !== want ? rules.pickWhy[range && cost(kits[0].buy) > range[1] ? "beyond" : "range"] : rules.pickWhy[small ? "dust" : mine && a.pace[0] === "try" ? "tryOwn" : (a.pace[0] as "once")],
    next: nextItem(picked),
    recipe: rules.recipes[a.tone[0] as "warm"],
    lessons: (settings.length ? uniq(settings.flatMap((p) => rules.wait[p].lessons)) : J.lessons).slice(0, 3),
  }, req);

  function nextItem({ body, buy, lenses, acc }: Kit): Advice["next"] {
    // Ống mới phải kéo xa hơn, rộng hơn hoặc sáng hơn hẳn ống đã có trong bộ
    const adds = (l: Product) => lenses.every((o) => num(l, "focalMin") < num(o, "focalMin") / 1.25 || num(l, "focalMax") > num(o, "focalMax") * 1.25 || aperture(o) / aperture(l) >= 1.25 || (l.slug.includes("macro") && !o.slug.includes("macro")));
    const free = (s: string) => !have.has(s) && !buy.includes(s) && (!isLens(s) || adds(get(s))) && !(get(s).group === "flash" && acc.some((x) => get(x).group === "flash"));
    // Máy ống liền thì bước tiếp theo là máy thay được ống kính
    const swap = takesLenses(body) ? undefined : kits.find((k) => takesLenses(k.body) && free(k.body.slug));
    if (swap) return { slug: swap.body.slug, why: text.nextBody };
    const dream = dreams(body).find((s) => free(s) && !mismatch(get(s), body));
    if (dream) return { slug: dream, why: rules.dream[a.dream[0] as "wide"].why };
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

/** Ống thuộc nhu cầu nào, để nói đúng lý do: ưu tiên nhu cầu chính, ống không giỏi việc đó thì tìm nhu cầu mà nó giỏi nhất. */
function lensJob(slug: string, job: Job, body: Product, a: Answers): Job {
  const share = (j: KitJob) => {
    const picks = lensesFor(body, j, a);
    return (picks.find((l) => l.slug === slug)?.fit ?? 0) / Math.max(...picks.map((l) => l.fit));
  };
  if (job === "light" ? grams(get(slug)) <= SMALL_LENS : job === "shake" ? share("vlog") >= 0.6 : job === "sound" || share(job) >= 0.55) return job;
  return (["portrait", "wide", "reach", "detail", "stage", "fast", "allround"] as const).map((j) => [j, share(j)] as const).reduce((x, y) => (y[1] > x[1] + 0.05 ? y : x))[0];
}

type Difference = { short: string; gain: string; stop: string };

/** Bộ sau làm được gì hơn bộ trước, tính từ thông số trong danh mục, xếp theo thứ tự quan trọng của nhu cầu. */
function differences(from: Kit | null, to: Kit, order: string[], video: boolean, filming = false): Difference[] {
  if (!from) return [];
  const found = new Map<Feature, Record<string, number>>();
  const s = (k: Kit) => specsOf(k.body);
  const c = (k: Kit) => cameraFacts(k.body.slug);
  const [was, now] = [c(from), c(to)];
  const fps = (k: Kit) => Math.max(0, ...((s(k).video4k as number[] | undefined) ?? []));
  // Tiêu cự quy đổi full-frame và khẩu độ lớn nhất, gộp mọi ống trong bộ
  const optics = (k: Kit) => {
    if (!takesLenses(k.body)) {
      const [min, max, f] = c(k).lens!;
      return { min, max, f };
    }
    if (!k.lenses.length) return undefined;
    const crop = c(k).sensor === 2 ? 1.5 : 1;
    return {
      min: Math.min(...k.lenses.map((l) => num(l, "focalMin"))) * crop,
      max: Math.max(...k.lenses.map((l) => num(l, "focalMax"))) * crop,
      f: Math.min(...k.lenses.map(aperture)),
    };
  };
  if (now.sensor > was.sensor) found.set("sensor", {});
  if (now.af === 3 && was.af < 3) found.set("ai", {});
  if (now.af === 2 && was.af < 2) found.set("tracking", {});
  if (!filming && now.burst >= 2 && now.burst > was.burst) found.set("burst", {});
  if (now.stab === "ibis" && was.stab !== "ibis") found.set("ibis", {});
  if (now.slots > was.slots) found.set("slots", {});
  if (!filming && now.evf && !was.evf) found.set("evf", {});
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
