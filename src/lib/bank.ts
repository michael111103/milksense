/**
 * Question bank CONTOH untuk prototype. Struktur mengikuti brief (question_id, module, prompt,
 * answer_type, options, required, branching_condition, clinical_flag, version).
 * Isi klinis final disusun & disetujui tim klinis forMama lewat admin.
 */
export type Tier = "free" | "basic" | "advanced";
export type Module = string;
export type Opt = { v: string; label: string; flag?: string; hint?: string; /** arahan khusus bila opsi tanda bahaya ini dipilih */ advice?: string; /** kalimat ringkas untuk halaman hasil, bila label tidak jelas berdiri sendiri */ note?: string };
/** percabangan dalam bentuk data: tampil bila jawaban pertanyaan `q` termasuk salah satu `in` */
export type Cond = { q: string; in: string[] };
export type Question = {
  id: string;
  module: Module;
  prompt: string;
  help?: string;
  type: "single" | "multi" | "text";
  /** boleh dikosongkan (hanya untuk isian teks) */
  optional?: boolean;
  placeholder?: string;
  options: Opt[];
  /** percabangan (data, bisa diedit di admin). Array = semua syarat harus terpenuhi. */
  cond?: Cond | Cond[] | null;
  /** tampil bila kondisi ini terpenuhi (diturunkan dari cond) */
  when?: (a: Answers) => boolean;
  /** paket minimal yang menanyakan pertanyaan ini */
  tier: Tier;
  version: number;
};
export type Answers = Record<string, string | string[]>;

const condOne = (c: Cond, a: Answers) => {
  const v = a[c.q];
  return (Array.isArray(v) ? v : v ? [v] : []).some((x) => c.in.includes(x));
};
export const condFn = (c: Cond | Cond[]) => (a: Answers) => (Array.isArray(c) ? c : [c]).every((x) => condOne(x, a));

export const MODULE_LABEL: Record<string, string> = {
  onboarding: "Tentang Mama",
  safety: "Cek keamanan",
  method: "Cara menyusui",
  dbf: "Menyusui langsung",
  pumping: "Pumping",
  history: "Riwayat Mama",
};

export const QUESTIONS: Question[] = [
  // 01 — onboarding
  {
    id: "baby_age",
    module: "onboarding",
    prompt: "Berapa usia si kecil sekarang?",
    type: "single",
    tier: "free",
    version: 1,
    options: [
      { v: "lt2w", label: "Kurang dari 2 minggu" },
      { v: "2to6w", label: "2–6 minggu" },
      { v: "6wto3m", label: "6 minggu – 3 bulan" },
      { v: "3to6m", label: "3–6 bulan" },
      { v: "gt6m", label: "Lebih dari 6 bulan" },
    ],
  },
  {
    id: "goal",
    module: "onboarding",
    prompt: "Apa yang paling ingin Mama pahami hari ini?",
    type: "single",
    tier: "free",
    version: 1,
    options: [
      { v: "low", label: "ASI terasa kurang, ingin tahu penyebabnya" },
      { v: "booster", label: "Sedang mempertimbangkan ASI booster" },
      { v: "keep", label: "Ingin menjaga produksi ASI tetap stabil" },
    ],
  },
  {
    id: "worry",
    module: "onboarding",
    prompt: "Ceritakan singkat apa yang paling Mama khawatirkan soal ASI saat ini",
    help: "Tulis dengan kata-kata Mama sendiri. Satu-dua kalimat sudah cukup.",
    type: "text",
    placeholder: "Contoh: hasil pumping saya makin sedikit sejak kembali kerja…",
    tier: "free",
    version: 1,
    options: [],
  },
  // 02 — safety screening (selalu gratis)
  {
    id: "rf_baby",
    module: "safety",
    prompt: "Apakah si kecil mengalami salah satu kondisi ini?",
    help: "Pilih semua yang sesuai. Bagian ini selalu gratis.",
    type: "multi",
    tier: "free",
    version: 1,
    options: [
      { v: "lethargic", label: "Sangat lemas, sulit dibangunkan untuk menyusu", flag: "urgent" },
      { v: "dehydration", label: "Mulut kering, ubun-ubun cekung, atau tidak pipis lebih dari 6 jam", flag: "urgent" },
      { v: "jaundice", label: "Kuning makin parah atau menyebar ke perut dan kaki", flag: "urgent" },
      { v: "wet_low", label: "Popok basah kurang dari 6 kali sehari (setelah usia 5 hari)", flag: "soon" },
      { v: "weight", label: "Berat badan turun, atau belum kembali ke berat lahir di usia 2 minggu", flag: "soon" },
      { v: "none", label: "Tidak ada" },
    ],
  },
  {
    id: "rf_mother",
    module: "safety",
    prompt: "Bagaimana dengan Mama sendiri, ada yang sedang dialami?",
    help: "Pilih semua yang sesuai.",
    type: "multi",
    tier: "free",
    version: 1,
    options: [
      { v: "mastitis", label: "Demam dan payudara merah, panas, atau sangat nyeri", flag: "soon" },
      { v: "bleeding", label: "Perdarahan banyak atau makin banyak setelah melahirkan", flag: "urgent" },
      { v: "mood", label: "Merasa sangat sedih atau cemas sampai sulit merawat diri dan si kecil", flag: "soon" },
      { v: "none", label: "Tidak ada" },
    ],
  },
  // 03 — feeding method
  {
    id: "method",
    module: "method",
    prompt: "Bagaimana si kecil minum ASI saat ini?",
    help: "Pertanyaan berikutnya menyesuaikan jawaban ini.",
    type: "single",
    tier: "free",
    version: 1,
    options: [
      { v: "dbf", label: "Menyusu langsung (DBF)" },
      { v: "pump", label: "Pumping saja (exclusive pumping)" },
      { v: "combo", label: "Kombinasi DBF dan pumping" },
    ],
  },
  {
    id: "formula",
    module: "method",
    prompt: "Apakah si kecil juga mendapat susu formula?",
    type: "single",
    tier: "free",
    version: 1,
    options: [
      { v: "no", label: "Tidak" },
      { v: "some", label: "Sesekali / sedikit" },
      { v: "most", label: "Ya, cukup banyak setiap hari" },
    ],
  },
  // 04 — feeding assessment: DBF
  {
    id: "dbf_freq",
    module: "dbf",
    prompt: "Dalam 24 jam, berapa kali si kecil menyusu langsung?",
    type: "single",
    tier: "free",
    version: 1,
    cond: { q: "method", in: ["dbf", "combo"] },
    options: [
      { v: "lt8", label: "Kurang dari 8 kali", flag: "removal" },
      { v: "8to12", label: "8–12 kali" },
      { v: "gt12", label: "Lebih dari 12 kali" },
    ],
  },
  {
    id: "dbf_pain",
    module: "dbf",
    prompt: "Apakah menyusu terasa nyeri, atau puting lecet?",
    type: "single",
    tier: "basic",
    version: 1,
    cond: { q: "method", in: ["dbf", "combo"] },
    options: [
      { v: "no", label: "Tidak nyeri" },
      { v: "start", label: "Nyeri sebentar di awal saja" },
      { v: "yes", label: "Nyeri sepanjang menyusu atau puting lecet", flag: "latch" },
    ],
  },
  {
    id: "dbf_swallow",
    module: "dbf",
    prompt: "Saat menyusu, apakah si kecil terdengar atau terlihat menelan?",
    type: "single",
    tier: "basic",
    version: 1,
    cond: { q: "method", in: ["dbf", "combo"] },
    options: [
      { v: "yes", label: "Ya, sering terdengar menelan" },
      { v: "rare", label: "Jarang", flag: "transfer" },
      { v: "unsure", label: "Tidak yakin", flag: "unknown" },
    ],
  },
  {
    id: "dbf_duration",
    module: "dbf",
    prompt: "Biasanya berapa lama satu sesi menyusu?",
    type: "single",
    tier: "advanced",
    version: 1,
    cond: { q: "method", in: ["dbf", "combo"] },
    options: [
      { v: "short", label: "Kurang dari 5 menit" },
      { v: "normal", label: "10–30 menit" },
      { v: "long", label: "Hampir selalu lebih dari 45 menit", flag: "transfer" },
    ],
  },
  // 04 — feeding assessment: pumping
  {
    id: "pump_freq",
    module: "pumping",
    prompt: "Dalam 24 jam, berapa kali Mama pumping?",
    type: "single",
    tier: "free",
    version: 1,
    cond: { q: "method", in: ["pump", "combo"] },
    options: [
      { v: "lt6", label: "Kurang dari 6 kali", flag: "removal" },
      { v: "6to7", label: "6–7 kali" },
      { v: "ge8", label: "8 kali atau lebih" },
    ],
  },
  {
    id: "notes",
    module: "method",
    prompt: "Ada hal lain yang ingin Mama ceritakan?",
    help: "Misalnya kebiasaan harian, obat yang baru dimulai, atau hal yang sudah dicoba.",
    type: "text",
    optional: true,
    placeholder: "Opsional. Boleh dikosongkan.",
    tier: "free",
    version: 1,
    options: [],
  },
  {
    id: "flange",
    module: "pumping",
    prompt: "Apakah ukuran corong (flange) pompa pernah diukur sesuai puting Mama?",
    type: "single",
    tier: "basic",
    version: 1,
    cond: { q: "method", in: ["pump", "combo"] },
    options: [
      { v: "yes", label: "Sudah diukur dan pas" },
      { v: "no", label: "Belum pernah diukur", flag: "flange" },
      { v: "unsure", label: "Tidak yakin", flag: "flange" },
    ],
  },
  {
    id: "pump_pain",
    module: "pumping",
    prompt: "Bagaimana rasanya saat pumping?",
    type: "single",
    tier: "basic",
    version: 1,
    cond: { q: "method", in: ["pump", "combo"] },
    options: [
      { v: "ok", label: "Nyaman" },
      { v: "pain", label: "Sakit, perih, atau puting lecet", flag: "flange" },
    ],
  },
  {
    id: "pump_type",
    module: "pumping",
    prompt: "Pompa apa yang paling sering Mama pakai?",
    type: "single",
    tier: "advanced",
    version: 1,
    cond: { q: "method", in: ["pump", "combo"] },
    options: [
      { v: "double", label: "Elektrik double" },
      { v: "single", label: "Elektrik single" },
      { v: "manual", label: "Manual" },
      { v: "wearable", label: "Wearable / handsfree", flag: "pump_perf" },
    ],
  },
  {
    id: "pump_output",
    module: "pumping",
    prompt: "Berapa kira-kira hasil sekali pumping (kedua payudara)?",
    help: "Perkiraan saja. Hasil pumping bukan ukuran pasti produksi ASI.",
    type: "single",
    tier: "basic",
    version: 1,
    cond: { q: "method", in: ["pump", "combo"] },
    options: [
      { v: "lt30", label: "Kurang dari 30 ml" },
      { v: "30to60", label: "30–60 ml" },
      { v: "60to120", label: "60–120 ml" },
      { v: "gt120", label: "Lebih dari 120 ml" },
      { v: "unsure", label: "Tidak tahu / tidak dicatat" },
    ],
  },
  // 05 — maternal history
  {
    id: "meds",
    module: "history",
    prompt: "Apakah Mama sedang mengonsumsi salah satu dari ini?",
    help: "Pilih semua yang sesuai.",
    type: "multi",
    tier: "basic",
    version: 1,
    options: [
      { v: "estrogen_kb", label: "KB yang mengandung estrogen (pil/suntik kombinasi)", flag: "med_supply" },
      { v: "decongestant", label: "Obat flu/pilek yang mengandung pseudoefedrin", flag: "med_supply" },
      { v: "diabetes_med", label: "Obat diabetes atau penurun gula darah", flag: "ci_glucose" },
      { v: "anticoag", label: "Obat pengencer darah", flag: "ci_bleed" },
      { v: "none", label: "Tidak ada" },
      { v: "unknown", label: "Tidak yakin / ada obat lain", flag: "unknown" },
    ],
  },
  {
    id: "allergy",
    module: "history",
    prompt: "Apakah Mama punya alergi terhadap kacang-kacangan atau polong-polongan?",
    help: "Misalnya kacang tanah, kedelai, atau buncis.",
    type: "single",
    tier: "basic",
    version: 1,
    options: [
      { v: "yes", label: "Ya", flag: "ci_legume" },
      { v: "no", label: "Tidak" },
      { v: "unsure", label: "Tidak yakin", flag: "unknown" },
    ],
  },
  {
    id: "supplement",
    module: "history",
    prompt: "Apakah Mama sudah pernah minum ASI booster atau suplemen pelancar ASI?",
    type: "single",
    tier: "basic",
    version: 1,
    options: [
      { v: "no", label: "Belum pernah" },
      { v: "yes_help", label: "Pernah, terasa membantu" },
      { v: "yes_nohelp", label: "Pernah, tidak terasa bedanya" },
      { v: "yes_side", label: "Pernah, ada efek samping" },
    ],
  },
  {
    id: "hormonal",
    module: "history",
    prompt: "Apakah Mama punya riwayat salah satu kondisi ini?",
    help: "Pilih semua yang sesuai.",
    type: "multi",
    tier: "advanced",
    version: 1,
    options: [
      { v: "pcos", label: "PCOS", flag: "hormonal" },
      { v: "thyroid", label: "Gangguan tiroid", flag: "hormonal" },
      { v: "diabetes", label: "Diabetes (termasuk diabetes saat hamil)", flag: "hormonal" },
      { v: "none", label: "Tidak ada" },
    ],
  },
  {
    id: "pregnancy",
    module: "history",
    prompt: "Selama kehamilan, apakah ada salah satu kondisi ini?",
    type: "multi",
    tier: "advanced",
    version: 1,
    options: [
      { v: "preterm", label: "Si kecil lahir prematur (sebelum 37 minggu)", flag: "transfer" },
      { v: "gdm", label: "Diabetes saat hamil", flag: "hormonal" },
      { v: "preeclampsia", label: "Tekanan darah tinggi / preeklamsia", flag: "hormonal" },
      { v: "none", label: "Tidak ada" },
    ],
  },
  {
    id: "prior_lactation",
    module: "history",
    prompt: "Bagaimana pengalaman menyusui Mama sebelumnya?",
    type: "single",
    tier: "advanced",
    version: 1,
    options: [
      { v: "first", label: "Ini anak pertama" },
      { v: "ok", label: "Lancar pada anak sebelumnya" },
      { v: "low", label: "ASI juga terasa kurang pada anak sebelumnya", flag: "tissue" },
    ],
  },
  {
    id: "birth",
    module: "history",
    prompt: "Saat melahirkan, apakah ada salah satu kondisi ini?",
    type: "multi",
    tier: "advanced",
    version: 1,
    options: [
      { v: "pph", label: "Perdarahan banyak setelah melahirkan", flag: "hormonal" },
      { v: "retained", label: "Ada sisa plasenta", flag: "hormonal" },
      { v: "separation", label: "Terpisah lama dengan si kecil di awal (misalnya NICU)", flag: "removal" },
      { v: "none", label: "Tidak ada" },
    ],
  },
  {
    id: "breast",
    module: "history",
    prompt: "Tentang payudara Mama, mana yang sesuai?",
    type: "multi",
    tier: "advanced",
    version: 1,
    options: [
      { v: "surgery", label: "Pernah operasi payudara", flag: "tissue" },
      { v: "nochange", label: "Payudara hampir tidak membesar selama hamil", flag: "tissue" },
      { v: "none", label: "Tidak ada" },
    ],
  },
];

/** turunkan fungsi `when` dari data `cond` */
export function hydrateQuestions(list: Question[]) {
  for (const q of list) q.when = q.cond ? condFn(q.cond) : undefined;
}
hydrateQuestions(QUESTIONS);
export const moduleLabel = (m: string) => MODULE_LABEL[m] ?? m;

export const TIER_ORDER: Tier[] = ["free", "basic", "advanced"];
export const tierAllows = (has: Tier, need: Tier) => TIER_ORDER.indexOf(has) >= TIER_ORDER.indexOf(need);

/** daftar pertanyaan yang aktif untuk paket & jawaban saat ini */
export function activeQuestions(tier: Tier, a: Answers) {
  return QUESTIONS.filter((q) => tierAllows(tier, q.tier) && (!q.when || q.when(a)));
}
