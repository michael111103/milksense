/**
 * Konten klinis aktif (pertanyaan, aturan, bahan aktif, produk, kontak rujukan).
 * Bawaan dari kode, lalu diganti konten yang disimpan tim forMama lewat admin.
 * Array diganti di tempat supaya semua modul yang mengimpornya ikut memakai konten terbaru.
 */
import { hydrateQuestions, QUESTIONS, type Question } from "./bank";
import { INGREDIENTS, RULES, type Ingredient, type Rule } from "./knowledge";
import { PRODUCTS, type Product } from "./products";
import { COMBOS, type Combo } from "./combos";

export type Referral = { id: string; name: string; kind: string; forWhat: string; phone: string; link: string; hours: string };
export const REFERRALS: Referral[] = [];

export type QuestionData = Omit<Question, "when">;
export type Content = {
  questions: QuestionData[];
  rules: Rule[];
  ingredients: Ingredient[];
  products: Product[];
  referrals: Referral[];
  /** aturan kombinasi jawaban (mis. usia hari × jumlah BAK) */
  combos?: Combo[];
};

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export function snapshot(): Content {
  return clone({
    questions: QUESTIONS.map(({ when: _w, ...q }) => q),
    rules: RULES,
    ingredients: INGREDIENTS,
    products: PRODUCTS,
    referrals: REFERRALS,
    combos: COMBOS,
  });
}

export const DEFAULT_CONTENT: Content = snapshot();

const swap = <T,>(arr: T[], next: T[] | undefined) => {
  if (Array.isArray(next)) arr.splice(0, arr.length, ...next);
};

export function applyContent(c: Partial<Content>) {
  const d = clone(c);
  swap(QUESTIONS, d.questions as Question[]);
  hydrateQuestions(QUESTIONS);
  swap(RULES, d.rules);
  swap(INGREDIENTS, d.ingredients);
  swap(PRODUCTS, d.products);
  swap(REFERRALS, d.referrals);
  swap(COMBOS, d.combos ?? []);
}

export const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** konten aktif dari database (null bila belum ada / tidak terhubung) */
export async function fetchLiveContent(): Promise<{ data: Content; version: number } | null> {
  if (!SB_URL || !SB_KEY) return null;
  const r = await fetch(`${SB_URL}/rest/v1/ms_content?id=eq.live&select=data,version`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    cache: "no-store",
  });
  if (!r.ok) return null;
  const rows = (await r.json()) as { data: Content; version: number }[];
  return rows[0] ?? null;
}
