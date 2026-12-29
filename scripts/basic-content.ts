/**
 * Kuesioner paket Basic (Booster Match) dari dokumen tim forMama, 29 Des 2026.
 * Menghasilkan konten lengkap (pertanyaan + aturan kombinasi) di atas konten bawaan.
 * Jalankan: npx tsx scripts/basic-content.ts > /tmp/basic.json
 *
 * Asumsi sementara (menunggu jawaban forMama, lihat catatan pertanyaan):
 * - Tingkat: lemas, dehidrasi (mulut kering/ubun-ubun cekung), perdarahan = segera ke IGD; tanda bahaya lain = periksa dalam 24 jam.
 * - Rentang usia hari memakai target hari pertama rentangnya (2–3 hari → target hari 2).
 * - Berat di bawah berat lahir pada usia 0–10 hari = perlu konseling; mulai 11–14 hari = tanda bahaya.
 * - Pilihan yang bertumpuk dirapikan (6–7 kali, 1 kali atau lebih, lebih dari 6 kali).
 */
import type { Cond, Opt } from "../src/lib/bank";
import type { Combo } from "../src/lib/combos";
import { snapshot, type QuestionData } from "../src/lib/content";

const base = snapshot();
const AGE = "baby_age";
const G = {
  a: ["a0_14"],
  b: ["a15_29"],
  c: ["m1_2", "m3_5"],
  e: ["m6_11", "m12_24"],
} as const;
type Grp = keyof typeof G;
const age = (g: Grp): Cond => ({ q: AGE, in: [...G[g]] });

const o = (v: string, label: string, flag?: string, note?: string): Opt => ({ v, label, ...(flag ? { flag } : {}), ...(flag && note ? { note } : {}) });
const U = "urgent", S = "soon", K = "counsel";

let ver = 1;
const q = (p: Omit<QuestionData, "version" | "tier"> & { tier?: QuestionData["tier"] }): QuestionData => ({ tier: "basic", version: ver, ...p });

const questions: QuestionData[] = [
  q({
    id: AGE, module: "Tentang si kecil", prompt: "Berapa usia bayi Mama saat ini?", type: "single", tier: "free",
    options: [o("a0_14", "0–14 hari"), o("a15_29", "15–29 hari"), o("m1_2", "1 bulan – 2 bulan 29 hari"), o("m3_5", "3 bulan – 5 bulan 29 hari"), o("m6_11", "6 bulan – 11 bulan 29 hari"), o("m12_24", "12–24 bulan")],
  }),
  q({
    id: "goal", module: "Tentang si kecil", prompt: "Apa yang paling ingin Mama pahami hari ini?", type: "single", tier: "free",
    options: [o("dbf", "Seputar menyusui langsung (DBF)"), o("pump", "Seputar pumping"), o("supply", "Seputar menaikkan produksi ASI"), o("mpasi", "Seputar MPASI"), o("unsure", "Belum yakin, sepertinya banyak yang belum tahu")],
  }),
];

const babyDanger: Record<Grp, Opt[]> = {
  a: [o("lemas", "Sangat lemas, sulit dibangunkan untuk menyusu", U), o("dehidrasi", "Mulut kering, ubun-ubun cekung, atau tidak pipis lebih dari 6 jam", U), o("kuning", "Kuning makin parah atau menyebar ke perut dan kaki", S), o("popok", "Popok basah kurang dari 6 kali sehari (setelah usia 5 hari)", S), o("bb", "Berat badan turun, atau belum kembali ke berat lahir di usia 2 minggu", S)],
  b: [o("lemas", "Sangat lemas, sulit dibangunkan untuk menyusu", U), o("dehidrasi", "Mulut kering, ubun-ubun cekung, atau tidak pipis lebih dari 6 jam", U), o("kuning", "Kuning makin parah atau menyebar ke perut dan kaki", S), o("popok", "Popok basah kurang dari 6 kali sehari", S), o("bb", "Berat badan turun, atau belum kembali ke berat lahir di usia 2 minggu", S)],
  c: [o("lemas", "Sangat lemas, sulit dibangunkan untuk menyusu", U), o("dehidrasi", "Mulut kering, ubun-ubun cekung", U), o("popok", "Popok basah kurang dari 6 kali sehari", S), o("bb", "Berat badan turun atau stuck", S)],
  e: [o("lemas", "Sangat lemas, sulit dibangunkan untuk menyusu", U), o("dehidrasi", "Mulut kering, ubun-ubun cekung", U), o("bb", "Berat badan turun atau stuck", S)],
};
const mamaBase = [o("puting_sakit", "Puting sakit saat menyusui", K), o("lecet", "Puting lecet atau luka", K), o("bengkak", "Payudara terasa penuh atau bengkak", K), o("benjolan", "Ada benjolan atau bagian payudara yang nyeri", K), o("latch", "Bayi sulit melekat (latch)", K), o("asi_sedikit", "Produksi ASI sedikit", K)];
const mamaOpts = (g: Grp): Opt[] => [
  o("none", "Tidak ada kendala"),
  ...mamaBase,
  ...(g === "a" || g === "b" ? [o("perdarahan", "Perdarahan banyak atau makin banyak setelah melahirkan", U)] : []),
  o("sedih", "Merasa sangat sedih atau cemas sampai sulit merawat diri dan si kecil", S),
];

const methodOpts = [o("dbf", "Menyusu langsung (DBF)"), o("pump", "ASI perah (pumping)"), o("combo", "Kombinasi DBF dan pumping"), o("asi_formula", "ASI dan formula"), o("formula", "Formula saja")];

for (const g of ["a", "b", "c", "e"] as Grp[]) {
  const A = age(g);
  const mod = { a: "Usia 0–14 hari", b: "Usia 15–29 hari", c: "Usia 1–5 bulan", e: "Usia 6–24 bulan" }[g];
  if (g === "a")
    questions.push(q({
      id: "age_days_a", module: mod, cond: A, prompt: "Berapa usia bayi Mama saat ini?", help: "Jawaban ini menentukan target pipis, BAB, dan berat badan si kecil.", type: "single",
      options: [o("d0_1", "0–1 hari"), o("d2_3", "2–3 hari"), o("d4_6", "4–6 hari"), o("d7_10", "7–10 hari"), o("d11_14", "11–14 hari")],
    }));
  questions.push(q({ id: `method_${g}`, module: mod, cond: A, prompt: "Bagaimana asupan bayi Mama saat ini?", type: "single", options: methodOpts }));
  questions.push(q({
    id: `pump_${g}`, module: mod, cond: [A, { q: `method_${g}`, in: ["pump", "combo"] }], prompt: "Berapa kali Mama pumping dalam 24 jam terakhir?", type: "single",
    options: [o("lt6", "Kurang dari 6 kali", g === "e" ? undefined : K, "Pumping kurang dari 6 kali sehari"), o("6_7", "6–7 kali"), o("ge8", "8 kali atau lebih"), o("unsure", "Tidak tentu", K, "Jadwal pumping belum teratur")],
  }));
  if (g === "a") {
    questions.push(q({
      id: "bak_a", module: mod, cond: A, prompt: "Berapa kali bayi pipis dalam 24 jam terakhir?", type: "single",
      options: [o("b0", "0 kali"), o("b1", "1 kali"), o("b2", "2 kali"), o("b3", "3 kali"), o("b4", "4 kali"), o("b5", "5 kali"), o("b6", "6 kali atau lebih"), o("unknown", "Tidak tahu", K, "Jumlah pipis si kecil belum diketahui")],
    }));
    questions.push(q({
      id: "bab_a", module: mod, cond: A, prompt: "Berapa kali bayi BAB dalam 24 jam terakhir?", type: "single",
      options: [o("c0", "0 kali"), o("c1", "1 kali"), o("c2", "2 kali"), o("c3", "3 kali"), o("c4", "4 kali atau lebih"), o("unknown", "Tidak tahu", K, "Jumlah BAB si kecil belum diketahui")],
    }));
    questions.push(q({
      id: "babcolor_a", module: mod, cond: A, prompt: "Bagaimana warna BAB bayi saat ini?", type: "single",
      options: [o("mekonium", "Hitam pekat dan lengket (mekonium)"), o("hijau_tua", "Hijau tua"), o("hijau_coklat", "Hijau kecokelatan"), o("kuning", "Kuning"), o("pucat", "Putih atau pucat", S, "BAB si kecil berwarna putih atau pucat"), o("belum", "Belum pernah BAB")],
    }));
    questions.push(q({
      id: "weight_a", module: mod, cond: A, prompt: "Bagaimana perkembangan berat badan bayi?", type: "single",
      options: [o("never", "Belum pernah ditimbang lagi setelah lahir", K, "Berat badan si kecil belum ditimbang lagi setelah lahir"), o("below", "Berat badan terakhir masih di bawah berat lahir", K, "Berat badan si kecil masih di bawah berat lahir"), o("same", "Berat badan sudah sama dengan berat lahir"), o("above", "Berat badan sudah melebihi berat lahir"), o("unknown", "Tidak tahu", K, "Perkembangan berat badan si kecil belum diketahui")],
    }));
  } else {
    questions.push(q({
      id: `bak_${g}`, module: mod, cond: A, prompt: "Berapa kali bayi pipis dalam 24 jam terakhir?", type: "single",
      options: [o("lt5", "Kurang dari 5 kali", g === "e" ? undefined : S, "Pipis si kecil kurang dari 5 kali sehari"), o("5_6", "5–6 kali"), o("gt6", "Lebih dari 6 kali"), o("unknown", "Tidak tahu", K, "Jumlah pipis si kecil belum diketahui")],
    }));
    questions.push(q({
      id: `bab_${g}`, module: mod, cond: A, prompt: "Berapa kali bayi BAB dalam 24 jam terakhir?", type: "single",
      options: [o("none", "Tidak BAB"), o("ge1", "1 kali atau lebih"), o("unknown", "Tidak tahu", K, "Jumlah BAB si kecil belum diketahui")],
    }));
    questions.push(q({
      id: `babcolor_${g}`, module: mod, cond: [A, { q: `bab_${g}`, in: ["ge1", "unknown"] }], prompt: "Bagaimana warna BAB bayi saat ini?", type: "single",
      options: [o("hijau_kuning", "Hijau kekuningan"), o("hijau", "Hijau dan menyembur"), o("kuning", "Kuning"), o("pucat", "Putih atau pucat", S, "BAB si kecil berwarna putih atau pucat"), o("unknown", "Tidak tahu", K, "Warna BAB si kecil belum diketahui")],
    }));
    questions.push(q({
      id: `weight_${g}`, module: mod, cond: A, prompt: "Bagaimana perkembangan berat badan bayi?", type: "single",
      options: g === "b"
        ? [o("never", "Belum pernah ditimbang lagi setelah lahir", K, "Berat badan si kecil belum ditimbang lagi setelah lahir"), o("below", "Berat badan terakhir masih di bawah berat lahir", S, "Berat badan si kecil masih di bawah berat lahir"), o("same", "Berat badan sudah sama dengan berat lahir"), o("above", "Berat badan sudah melebihi berat lahir"), o("unknown", "Tidak tahu", K, "Perkembangan berat badan si kecil belum diketahui")]
        : [o("never", "Belum pernah ditimbang lagi setelah lahir", K, "Berat badan si kecil belum ditimbang lagi"), o("ok", "Berat badan sudah sesuai target"), o("notok", "Berat badan belum sesuai target", K, "Berat badan si kecil belum sesuai target"), o("unknown", "Tidak tahu", K, "Perkembangan berat badan si kecil belum diketahui")],
    }));
  }
  questions.push(q({
    id: `feed_${g}`, module: mod, cond: [A, { q: `method_${g}`, in: ["dbf", "combo"] }], prompt: "Seberapa sering bayi menyusu dalam 24 jam terakhir?", type: "single",
    options: [o("lt6", "Kurang dari 6 kali", g === "e" ? undefined : S, "Si kecil menyusu kurang dari 6 kali sehari"), o("6_7", "6–7 kali", g === "e" ? undefined : K, "Si kecil menyusu 6–7 kali sehari, di bawah anjuran 8–12 kali"), o("8_12", "8–12 kali"), o("gt12", "Lebih dari 12 kali"), o("unknown", "Tidak tahu", K, "Frekuensi menyusu si kecil belum diketahui")],
  }));
  questions.push(q({ id: `sb_${g}`, module: "safety", cond: A, tier: "free", prompt: "Apakah si kecil mengalami salah satu kondisi ini?", help: "Pilih semua yang sesuai.", type: "multi", options: [...babyDanger[g], o("none", "Tidak ada")] }));
  questions.push(q({ id: `sm_${g}`, module: "safety", cond: A, tier: "free", prompt: "Bagaimana dengan Mama sendiri, ada yang sedang dialami?", help: "Pilih semua yang sesuai.", type: "multi", options: mamaOpts(g) }));
}

// riwayat kesehatan bawaan: dibutuhkan untuk kontraindikasi bahan aktif booster
questions.push(...base.questions.filter((x) => x.module === "history"));

// target minimal BAK/BAB usia 0–14 hari (tabel forMama), rentang memakai hari pertamanya
const T: [string, number, number][] = [["d0_1", 1, 1], ["d2_3", 2, 2], ["d4_6", 4, 3], ["d7_10", 6, 3], ["d11_14", 6, 3]];
const bak = ["b0", "b1", "b2", "b3", "b4", "b5", "b6"];
const bab = ["c0", "c1", "c2", "c3", "c4"];
const combos: Combo[] = [];
for (const [d, minBak, minBab] of T) {
  const day = { q: "age_days_a", in: [d] };
  if (minBak > 0) combos.push({ id: `bak_${d}`, when: [age("a"), day, { q: "bak_a", in: bak.slice(0, minBak) }], flag: S, label: "Pipis si kecil masih di bawah target usianya" });
  if (minBab > 0) combos.push({ id: `bab_${d}`, when: [age("a"), day, { q: "bab_a", in: bab.slice(0, minBab) }], flag: S, label: "BAB si kecil masih di bawah target usianya" });
}
combos.push({ id: "bb_d11_14", when: [age("a"), { q: "age_days_a", in: ["d11_14"] }, { q: "weight_a", in: ["below"] }], flag: S, label: "Berat badan belum kembali ke berat lahir di usia 2 minggu" });

process.stdout.write(JSON.stringify({ ...base, questions, combos }));
