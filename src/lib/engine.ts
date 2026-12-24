import { QUESTIONS, type Answers, type Tier } from "./bank";
import { INGREDIENTS, RULES, type Ingredient, type Rule } from "./knowledge";
import { PRODUCTS, type Product } from "./products";

/** Kumpulkan semua flag dari jawaban. */
export function flagsOf(a: Answers): Set<string> {
  const out = new Set<string>();
  for (const q of QUESTIONS) {
    const v = a[q.id];
    if (!v || (q.when && !q.when(a))) continue; // abaikan jawaban dari cabang yang sudah tidak berlaku
    for (const val of Array.isArray(v) ? v : [v]) {
      const f = q.options.find((o) => o.v === val)?.flag;
      if (f) out.add(f);
    }
  }
  return out;
}

export type Triage = { level: "urgent" | "soon" | "ok"; reasons: string[] };

/** Safety triage deterministik: dijalankan sebelum apa pun, tidak bergantung AI, tidak dipaywall. */
export function triage(a: Answers): Triage {
  const reasons: string[] = [];
  let level: Triage["level"] = "ok";
  for (const q of QUESTIONS.filter((x) => x.module === "safety")) {
    const raw = a[q.id];
    const vals = Array.isArray(raw) ? raw : raw ? [raw] : [];
    for (const v of vals) {
      const o = q.options.find((x) => x.v === v);
      if (o?.flag === "urgent") {
        level = "urgent";
        reasons.push(o.label);
      } else if (o?.flag === "soon") {
        if (level !== "urgent") level = "soon";
        reasons.push(o.label);
      }
    }
  }
  return { level, reasons };
}

export type Result = {
  tier: Tier;
  triage: Triage;
  factors: Rule[];
  excluded: { ingredient: Ingredient; reason: string }[];
  matched: Ingredient[];
  needInfo: boolean;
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
  return { tier, triage: t, factors, excluded, matched: matched.slice(0, 3), needInfo, noMatchReason, ...pm, ruleVersion: "rules v0.1 (contoh)" };
}

const ING = new Map(INGREDIENTS.map((g) => [g.id, g]));

/**
 * Product matching: produk direkomendasikan hanya bila SEMUA bahan aktifnya sudah dinilai,
 * tidak ada yang dikecualikan untuk Mama, dan minimal satu bahannya lolos pengecekan.
 * Produk dengan bahan serupa tidak dianggap setara: setiap komposisi dicek satu per satu.
 */
export function matchProducts(matched: Ingredient[], excluded: Result["excluded"]) {
  const products: Result["products"] = [];
  const productsExcluded: Result["productsExcluded"] = [];
  if (!matched.length) return { products, productsExcluded };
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
