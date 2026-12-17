import { QUESTIONS, type Answers, type Tier } from "./bank";
import { INGREDIENTS, RULES, type Ingredient, type Rule } from "./knowledge";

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
  for (const id of ["rf_baby", "rf_mother"]) {
    const q = QUESTIONS.find((x) => x.id === id)!;
    const vals = (a[id] as string[] | undefined) ?? [];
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
  return { tier, triage: t, factors, excluded, matched: matched.slice(0, 3), needInfo, noMatchReason, ruleVersion: "rules v0.1 (contoh)" };
}
