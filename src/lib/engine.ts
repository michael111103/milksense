import { QUESTIONS, type Answers, type Tier } from "./bank";
import { INGREDIENTS, RULES, type Ingredient, type Rule } from "./knowledge";
import { PRODUCTS, type Product } from "./products";
import { COMBOS, condFn } from "./combos";

type Hit = { flag: string; label: string; advice?: string; qid: string };

/** Semua tanda dari jawaban aktif: flag per opsi + flag dari kombinasi jawaban. */
export function hitsOf(a: Answers): Hit[] {
  const out: Hit[] = [];
  for (const q of QUESTIONS) {
    const v = a[q.id];
    if (!v || (q.when && !q.when(a))) continue; // abaikan jawaban dari cabang yang sudah tidak berlaku
    for (const val of Array.isArray(v) ? v : [v]) {
      const o = q.options.find((x) => x.v === val);
      if (o?.flag) out.push({ flag: o.flag, label: o.note || o.label, advice: o.advice, qid: q.id });
    }
  }
  for (const c of COMBOS) {
    if (c.when.length && condFn(c.when)(a)) out.push({ flag: c.flag, label: c.label, advice: c.advice, qid: c.when[c.when.length - 1].q });
  }
  return out;
}

/** Kumpulkan semua flag dari jawaban. */
export function flagsOf(a: Answers): Set<string> {
  return new Set(hitsOf(a).map((h) => h.flag));
}

export type Triage = { level: "urgent" | "soon" | "ok"; reasons: string[]; advice: string[]; qids: string[] };

/** Safety triage deterministik: dijalankan sebelum apa pun, tidak bergantung AI, tidak dipaywall. */
export function triage(a: Answers): Triage {
  const hits = hitsOf(a).filter((h) => h.flag === "urgent" || h.flag === "soon");
  const level: Triage["level"] = hits.some((h) => h.flag === "urgent") ? "urgent" : hits.length ? "soon" : "ok";
  const uniq = <T,>(xs: T[]) => [...new Set(xs)];
  return {
    level,
    reasons: uniq(hits.map((h) => h.label)),
    advice: uniq(hits.map((h) => h.advice).filter(Boolean) as string[]),
    qids: uniq(hits.map((h) => h.qid)),
  };
}

/** Hal yang sebaiknya didiskusikan dengan konselor (flag "counsel"). */
export function counselOf(a: Answers): string[] {
  return [...new Set(hitsOf(a).filter((h) => h.flag === "counsel").map((h) => h.label))];
}

export type Result = {
  tier: Tier;
  triage: Triage;
  factors: Rule[];
  excluded: { ingredient: Ingredient; reason: string }[];
  matched: Ingredient[];
  needInfo: boolean;
  /** hal yang perlu didiskusikan dengan konselor */
  counsel: string[];
  noMatchReason?: string;
  /** produk yang komposisinya lolos pengecekan, beserta bahan yang cocok */
  products: { product: Product; via: string[] }[];
  /** produk yang tidak disarankan, beserta alasannya */
  productsExcluded: { product: Product; reason: string }[];
  ruleVersion: string;
};

/** Rule engine: menentukan faktor, kontraindikasi dan eligibility. AI hanya menjelaskan hasil ini. */
export function evaluate(a: Answers, tier: Tier): Result {
  const flags = flagsOf(a);
  const t = triage(a);
  const fired = RULES.filter((r) => flags.has(r.when)).sort((x, y) => y.priority - x.priority);
  const factors = fired.filter((r) => r.action === "factor");
  const needInfo = flags.has("unknown");

  const excluded: Result["excluded"] = [];
  const matched: Ingredient[] = [];
  let noMatchReason: string | undefined;

  if (t.level !== "ok") noMatchReason = "Ada tanda yang perlu diperiksa tenaga kesehatan lebih dulu, jadi rekomendasi ASI booster dihentikan.";
  else if (tier === "free") noMatchReason = "Rekomendasi bahan aktif tersedia di paket Booster Match dan Milk Supply Insight.";
  else if (needInfo) noMatchReason = "Beberapa informasi keamanan belum diketahui, jadi sistem tidak memberikan rekomendasi bahan aktif. Konsultasikan dulu dengan tenaga kesehatan.";
  else {
    for (const ing of INGREDIENTS) {
      const hit = ing.contraindications.find((c) => flags.has(c.flag));
      if (hit) excluded.push({ ingredient: ing, reason: hit.reason });
      else matched.push(ing);
    }
    if (!matched.length) noMatchReason = "Belum ada bahan aktif yang sesuai dengan kondisi Mama.";
  }
  const pm = matchProducts(matched, excluded);
  return { tier, triage: t, factors, excluded, matched: matched.slice(0, 3), needInfo, counsel: counselOf(a), noMatchReason, ...pm, ruleVersion: "rules v0.1 (contoh)" };
}

/**
 * Product matching: produk direkomendasikan hanya bila SEMUA bahan aktifnya sudah dinilai,
 * tidak ada yang dikecualikan untuk Mama, dan minimal satu bahannya lolos pengecekan.
 * Produk dengan bahan serupa tidak dianggap setara: setiap komposisi dicek satu per satu.
 */
export function matchProducts(matched: Ingredient[], excluded: Result["excluded"]) {
  const products: Result["products"] = [];
  const productsExcluded: Result["productsExcluded"] = [];
  if (!matched.length) return { products, productsExcluded };
  const ING = new Map(INGREDIENTS.map((g) => [g.id, g]));
  const ok = new Set(matched.map((g) => g.id));
  const bad = new Map(excluded.map((x) => [x.ingredient.id, x]));
  for (const p of PRODUCTS) {
    const hit = p.composition.map((c) => bad.get(c.ing)).find(Boolean);
    if (hit) {
      productsExcluded.push({ product: p, reason: `Mengandung ${hit.ingredient.name.toLowerCase()}. ${hit.reason}` });
      continue;
    }
    const unknown = [...(p.unreviewed ?? []), ...p.composition.filter((c) => !ING.has(c.ing)).map((c) => c.ing)];
    if (unknown.length) {
      productsExcluded.push({ product: p, reason: `Mengandung bahan yang belum dinilai tim forMama: ${unknown.join(", ").toLowerCase()}` });
      continue;
    }
    const via = p.composition.filter((c) => ok.has(c.ing)).map((c) => ING.get(c.ing)!.name);
    if (via.length) products.push({ product: p, via });
  }
  products.sort((a, b) => Number(b.product.verified) - Number(a.product.verified) || a.product.composition.length - b.product.composition.length);
  return { products: products.slice(0, 4), productsExcluded };
}
