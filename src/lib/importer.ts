/**
 * Membaca template data klinis forMama (spreadsheet) menjadi konten MilkSense.
 * Fungsi murni: menerima isi tiap sheet (baris berupa array sel), mengembalikan konten + catatan.
 */
import type { Opt, Question, Tier } from "./bank";
import type { Content, QuestionData, Referral } from "./content";
import type { Ingredient } from "./knowledge";
import type { Product, ProductForm } from "./products";

export type Cell = string | number | boolean | Date | null | undefined;
export type Sheets = Record<string, Cell[][]>;
export type ImportResult = {
  /** hanya bagian yang berisi data di spreadsheet */
  content: Partial<Content>;
  counts: { label: string; n: number }[];
  warnings: string[];
};

export const SHEET = {
  questions: "1. Pertanyaan",
  redflags: "2. Tanda Bahaya",
  ingredients: "3. Bahan Aktif",
  products: "4. Produk",
  referrals: "5. Kontak Rujukan",
} as const;

const str = (c: Cell) => (c == null ? "" : c instanceof Date ? c.toISOString().slice(0, 10) : String(c)).trim();
const low = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const split = (s: string, by = /[;\n]+/) => s.split(by).map((x) => x.trim()).filter(Boolean);
export const slug = (s: string) =>
  low(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "opsi";
const pad = (n: number) => String(n).padStart(3, "0");

/** baris contoh bawaan template (abu-abu) yang belum diubah */
const EXAMPLES = [
  "bagaimana cara mama memberikan asi saat ini?",
  "ukuran corong pompa yang mama pakai?",
  "popok basah sangat sedikit",
  "(diisi tim formama)",
  "(contoh merek)",
  "(nomor)",
];
const isExample = (row: string[]) => {
  const t = low(row.join(" | "));
  return EXAMPLES.some((e) => t.includes(e));
};

/** baris data di bawah judul kolom ("No" di kolom pertama) */
function table(rows: Cell[][] | undefined, warnings: string[], label: string): { head: string[]; rows: string[][] } {
  if (!rows?.length) return { head: [], rows: [] };
  const h = rows.findIndex((r) => low(str(r[0])) === "no");
  if (h < 0) {
    warnings.push(`Sheet "${label}" tidak ditemukan judul kolomnya, jadi dilewati.`);
    return { head: [], rows: [] };
  }
  const head = rows[h].map((c) => low(str(c)));
  const out: string[][] = [];
  let skipped = 0;
  for (const r of rows.slice(h + 1)) {
    const cells = head.map((_, i) => str(r[i]));
    if (cells.slice(1).every((c) => !c)) continue;
    if (isExample(cells)) {
      skipped++;
      continue;
    }
    out.push(cells);
  }
  if (skipped) warnings.push(`${label}: ${skipped} baris contoh bawaan template dilewati.`);
  return { head, rows: out };
}
const col = (head: string[], ...names: string[]) => head.findIndex((h) => names.some((n) => h.startsWith(n)));

const TIER: Record<string, Tier> = {
  "semua paket": "free",
  gratis: "free",
  "booster match": "basic",
  "milk supply insight": "advanced",
  "booster match + milk supply insight": "basic",
};
const FORMS: ProductForm[] = ["Kapsul", "Tablet", "Minuman serbuk", "Minuman siap minum", "Cookies", "Teh"];

export function importTemplate(sheets: Sheets, current: Content): ImportResult {
  const warnings: string[] = [];
  const content: Partial<Content> = {};
  const counts: ImportResult["counts"] = [];

  /* ---------- 3. Bahan aktif (lebih dulu, dipakai produk) ---------- */
  const ingT = table(sheets[SHEET.ingredients], warnings, "Bahan Aktif");
  if (ingT.rows.length) {
    const h = ingT.head;
    const [cName, cAlt, cEv, cSide, cNo, cInt, cRef] = [
      col(h, "nama bahan"), col(h, "nama lain"), col(h, "tingkat bukti"), col(h, "efek samping"),
      col(h, "tidak boleh"), col(h, "interaksi"), col(h, "sumber"),
    ];
    const list: Ingredient[] = [];
    let next = Math.max(0, ...current.ingredients.map((g) => Number(g.id.replace(/\D/g, "")) || 0));
    ingT.rows.forEach((r, i) => {
      const name = r[cName];
      if (!name) return warnings.push(`Bahan Aktif baris ${i + 1}: nama bahan kosong, dilewati.`);
      const old = current.ingredients.find((g) => low(g.name) === low(name));
      list.push({
        id: old?.id ?? `ING-${pad(++next)}`,
        name,
        synonyms: split(r[cAlt] ?? "", /[;,\n]+/),
        evidence: r[cEv] || old?.evidence || "Belum ada bukti",
        summary: old?.summary ?? "",
        pros: old?.pros ?? [],
        cons: old?.cons ?? [],
        sideEffects: split(r[cSide] ?? "", /[;,\n]+/),
        contraindications: old?.contraindications ?? [],
        contraText: r[cNo] || undefined,
        interactions: r[cInt] || undefined,
        stopWhen: old?.stopWhen ?? "",
        refs: split(r[cRef] ?? ""),
        reviewedAt: new Date().toISOString().slice(0, 10),
        status: "review",
      });
      if (r[cNo] && !old?.contraindications.length)
        warnings.push(`Bahan "${name}": kolom "Tidak boleh dikonsumsi oleh" perlu dihubungkan ke jawaban kuesioner di menu Bahan aktif, supaya otomatis dikecualikan.`);
    });
    content.ingredients = list;
    counts.push({ label: "Bahan aktif", n: list.length });
  }
  const ingredients = content.ingredients ?? current.ingredients;
  const findIng = (text: string) => {
    const t = low(text);
    return ingredients.find((g) => [g.name, ...g.synonyms].some((n) => n && t.startsWith(low(n))));
  };

  /* ---------- 1. Pertanyaan ---------- */
  const qT = table(sheets[SHEET.questions], warnings, "Pertanyaan");
  let mainQs: QuestionData[] | null = null;
  if (qT.rows.length) {
    const h = qT.head;
    const [cNo, cSec, cQ, cType, cOpt, cTier, cWhen] = [
      col(h, "no"), col(h, "bagian"), col(h, "pertanyaan"), col(h, "jenis"),
      col(h, "pilihan"), col(h, "paket"), col(h, "muncul"),
    ];
    const byNo = new Map<string, QuestionData>();
    const list: QuestionData[] = [];
    const pending: { q: QuestionData; when: string; row: number }[] = [];
    qT.rows.forEach((r, i) => {
      const prompt = r[cQ];
      if (!prompt) return warnings.push(`Pertanyaan baris ${i + 1}: kolom pertanyaan kosong, dilewati.`);
      const no = r[cNo] || String(i + 1);
      const old = current.questions.find((q) => low(q.prompt) === low(prompt));
      const kind = low(r[cType]);
      let type: Question["type"] = "single";
      let labels = split(r[cOpt] ?? "");
      if (kind.startsWith("pilih beberapa")) type = "multi";
      else if (kind.startsWith("ya")) labels = labels.length ? labels : ["Ya", "Tidak"];
      else if (kind.startsWith("angka") || kind.startsWith("teks")) type = "text";
      if (type !== "text" && !labels.length) {
        warnings.push(`Pertanyaan no. ${no}: pilihan jawaban kosong, diubah menjadi isian teks.`);
        type = "text";
      }
      const used = new Set<string>();
      const options: Opt[] = type === "text" ? [] : labels.map((label) => {
        const prev = old?.options.find((o) => low(o.label) === low(label));
        let v = prev?.v ?? slug(label);
        while (used.has(v)) v += "_2";
        used.add(v);
        return { v, label, ...(prev?.flag ? { flag: prev.flag } : {}) };
      });
      const tier = TIER[low(r[cTier])] ?? "free";
      if (r[cTier] && !TIER[low(r[cTier])]) warnings.push(`Pertanyaan no. ${no}: paket "${r[cTier]}" tidak dikenal, dianggap semua paket.`);
      const q: QuestionData = {
        id: old?.id ?? `q${slug(no)}`,
        module: r[cSec] || "Pertanyaan",
        prompt,
        type,
        ...(type === "text" ? { optional: false, placeholder: kind.startsWith("angka") ? "Isi angka" : "Tulis jawaban" } : {}),
        options,
        tier,
        version: (old?.version ?? 0) + 1,
        cond: null,
      };
      list.push(q);
      byNo.set(slug(no), q);
      const w = r[cWhen];
      if (w && !/^selalu/i.test(w)) pending.push({ q, when: w, row: i + 1 });
    });
    // "Jawaban no. 1 = Pumping atau Kombinasi"
    for (const { q, when } of pending) {
      const m = when.match(/no\.?\s*([\w-]+)\s*[=:]\s*(.+)$/i);
      const src = m && byNo.get(slug(m[1]));
      if (!m || !src) {
        warnings.push(`Pertanyaan "${q.prompt.slice(0, 50)}": kondisi "${when}" belum bisa dibaca, jadi pertanyaan ini selalu tampil. Atur percabangannya di menu Pertanyaan.`);
        continue;
      }
      const want = split(m[2], /\s+atau\s+|[;,/]+/i).map(low);
      const vals = src.options.filter((o) => want.some((x) => low(o.label).startsWith(x) || x.startsWith(low(o.label)))).map((o) => o.v);
      if (!vals.length) {
        warnings.push(`Pertanyaan "${q.prompt.slice(0, 50)}": jawaban "${m[2]}" tidak ditemukan di pertanyaan no. ${m[1]}, jadi pertanyaan ini selalu tampil.`);
        continue;
      }
      q.cond = { q: src.id, in: vals };
    }
    if (list.some((q) => q.options.some((o) => !o.flag) && q.type !== "text"))
      warnings.push("Hubungkan jawaban yang berpengaruh ke faktor atau kontraindikasi lewat kolom flag di menu Pertanyaan, supaya hasil analisis ikut berubah.");
    mainQs = list;
  }

  /* ---------- 2. Tanda bahaya ---------- */
  const rT = table(sheets[SHEET.redflags], warnings, "Tanda Bahaya");
  let safetyQs: QuestionData[] | null = null;
  if (rT.rows.length) {
    const h = rT.head;
    const [cWho, cCond, cAsk, cLvl, cAdv] = [col(h, "untuk"), col(h, "kondisi"), col(h, "pertanyaan"), col(h, "tingkat"), col(h, "arahan")];
    const groups: Record<"rf_baby" | "rf_mother", Opt[]> = { rf_baby: [], rf_mother: [] };
    rT.rows.forEach((r, i) => {
      const label = r[cCond] || r[cAsk];
      if (!label) return warnings.push(`Tanda Bahaya baris ${i + 1}: kondisi kosong, dilewati.`);
      const who = low(r[cWho]).startsWith("mama") ? "rf_mother" : "rf_baby";
      if (!r[cWho]) warnings.push(`Tanda Bahaya "${label}": kolom "Untuk" kosong, dianggap si kecil.`);
      const lv = low(r[cLvl]);
      const flag = lv.includes("igd") ? "urgent" : lv.includes("24") ? "soon" : undefined;
      let v = slug(label);
      while (groups[who].some((o) => o.v === v)) v += "_2";
      groups[who].push({ v, label, ...(r[cAsk] && r[cCond] ? { hint: r[cAsk] } : {}), ...(flag ? { flag } : {}), ...(r[cAdv] ? { advice: r[cAdv] } : {}) });
    });
    safetyQs = (["rf_baby", "rf_mother"] as const).map((id) => {
      const base = current.questions.find((q) => q.id === id);
      const keep = (base?.options ?? []).filter((o) => o.v === "none" || o.flag === "unknown");
      const opts = groups[id].length ? [...groups[id], ...(keep.length ? keep : [{ v: "none", label: "Tidak ada" }])] : base?.options ?? [];
      return {
        id,
        module: "safety",
        prompt: base?.prompt ?? (id === "rf_baby" ? "Apakah si kecil mengalami salah satu kondisi ini?" : "Bagaimana dengan Mama sendiri, ada yang sedang dialami?"),
        help: base?.help ?? "Pilih semua yang sesuai.",
        type: "multi" as const,
        tier: "free" as const,
        version: (base?.version ?? 0) + 1,
        options: opts,
        cond: null,
      };
    });
    counts.push({ label: "Tanda bahaya", n: groups.rf_baby.length + groups.rf_mother.length });
  }

  if (mainQs || safetyQs) {
    const safety = safetyQs ?? current.questions.filter((q) => q.module === "safety");
    const main = mainQs ?? current.questions.filter((q) => q.module !== "safety");
    const at = Math.min(mainQs ? 1 : main.findIndex((q) => q.module !== "onboarding"), main.length);
    content.questions = [...main.slice(0, Math.max(0, at)), ...safety, ...main.slice(Math.max(0, at))];
    if (mainQs) counts.push({ label: "Pertanyaan", n: mainQs.length });
  }

  /* ---------- 4. Produk ---------- */
  const pT = table(sheets[SHEET.products], warnings, "Produk");
  if (pT.rows.length) {
    const h = pT.head;
    const [cBrand, cName, cForm, cComp, cDose, cHow, cLink, cNote] = [
      col(h, "merek"), col(h, "nama produk"), col(h, "bentuk"), col(h, "komposisi"),
      col(h, "kadar"), col(h, "aturan"), col(h, "link"), col(h, "catatan"),
    ];
    const list: Product[] = [];
    pT.rows.forEach((r, i) => {
      if (!r[cName] && !r[cBrand]) return warnings.push(`Produk baris ${i + 1}: nama produk kosong, dilewati.`);
      const composition: Product["composition"] = [];
      const unreviewed: string[] = [];
      const doses = split(r[cDose] ?? "");
      const names = split(r[cComp] ?? "", /[;,\n]+/);
      const entries = doses.length ? doses : names;
      for (const e of entries) {
        const g = findIng(e);
        if (!g) {
          unreviewed.push(e.replace(/\s*[\d.,]+\s*(mg|g|mcg|µg|ml|iu)\b.*$/i, ""));
          continue;
        }
        const rest = e.slice(e.toLowerCase().indexOf(low(g.name)) + g.name.length).trim() || e.replace(/^[^\d]*/, "").trim();
        if (!composition.some((c) => c.ing === g.id)) composition.push({ ing: g.id, amount: rest });
      }
      for (const n of names) if (!findIng(n) && !unreviewed.some((u) => low(u) === low(n))) unreviewed.push(n);
      const name = r[cName] || r[cBrand];
      if (!entries.length) warnings.push(`Produk "${name}": komposisi kosong, produk tidak akan direkomendasikan.`);
      if (unreviewed.length) warnings.push(`Produk "${name}": bahan ${unreviewed.join(", ")} belum ada di daftar bahan aktif, jadi produk ini belum direkomendasikan.`);
      const form = FORMS.find((f) => low(f) === low(r[cForm])) ?? ((r[cForm] || "Kapsul") as ProductForm);
      list.push({
        id: `P-${pad(list.length + 1)}`,
        brand: r[cBrand] || "",
        name,
        form,
        origin: "",
        reg: "",
        composition,
        ...(unreviewed.length ? { unreviewed } : {}),
        serving: "Per sajian",
        howTo: r[cHow] || "",
        ...(r[cLink] ? { link: r[cLink] } : {}),
        ...(r[cNote] ? { note: r[cNote] } : {}),
        verified: false,
      } as Product);
    });
    content.products = list;
    counts.push({ label: "Produk", n: list.length });
  }

  /* ---------- 5. Kontak rujukan ---------- */
  const kT = table(sheets[SHEET.referrals], warnings, "Kontak Rujukan");
  if (kT.rows.length) {
    const h = kT.head;
    const [cName, cKind, cFor, cPhone, cLink, cHours] = [col(h, "nama"), col(h, "jenis"), col(h, "ditampilkan"), col(h, "nomor"), col(h, "link"), col(h, "jam")];
    const list: Referral[] = kT.rows
      .filter((r) => r[cName])
      .map((r, i) => ({ id: `R-${pad(i + 1)}`, name: r[cName], kind: r[cKind] ?? "", forWhat: r[cFor] ?? "", phone: r[cPhone] ?? "", link: r[cLink] ?? "", hours: r[cHours] ?? "" }));
    content.referrals = list;
    counts.push({ label: "Kontak rujukan", n: list.length });
  }

  if (!counts.length) warnings.unshift("Belum ada data yang bisa dibaca. Pastikan baris kuning sudah diisi dan nama sheet tidak diubah.");
  return { content, counts, warnings };
}
