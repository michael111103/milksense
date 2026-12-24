/**
 * Knowledge base CONTOH (bahan aktif & aturan klinis) untuk prototype.
 * Semua isi wajib diverifikasi & disetujui tim klinis forMama sebelum dipakai.
 * Dosis yang diteliti bersifat internal dan tidak ditampilkan ke pengguna.
 */
export type Ingredient = {
  id: string;
  name: string;
  synonyms: string[];
  /** tingkat bukti: "Kuat" | "Sedang" | "Terbatas" | "Belum ada bukti" (atau label lama) */
  evidence: string;
  summary: string;
  pros: string[];
  cons: string[];
  sideEffects: string[];
  /** flag kontraindikasi dari question bank */
  contraindications: { flag: string; reason: string }[];
  stopWhen: string;
  /** catatan bebas dari tim klinis */
  contraText?: string;
  interactions?: string;
  refs: string[];
  reviewedAt: string;
  status: "draft" | "review" | "approved";
};

export const INGREDIENTS: Ingredient[] = [
  {
    id: "ING-001",
    name: "Daun kelor",
    synonyms: ["Moringa oleifera", "moringa"],
    evidence: "rendah–sedang",
    summary: "Beberapa uji klinis kecil pada ibu menyusui melaporkan peningkatan volume ASI, tetapi kualitas dan jumlah studinya masih terbatas.",
    pros: ["Bahan pangan yang umum dikonsumsi di Indonesia", "Data keamanan jangka pendek relatif baik"],
    cons: ["Jumlah dan kualitas studi masih terbatas", "Efek berbeda-beda antar individu"],
    sideEffects: ["Gangguan pencernaan ringan"],
    contraindications: [],
    stopWhen: "Hentikan dan konsultasikan bila muncul ruam, diare berkepanjangan, atau si kecil tampak tidak nyaman.",
    refs: ["REF-012 (contoh)", "REF-019 (contoh)"],
    reviewedAt: "—",
    status: "review",
  },
  {
    id: "ING-002",
    name: "Fenugreek",
    synonyms: ["Klabet", "Trigonella foenum-graecum"],
    evidence: "rendah",
    summary: "Populer sebagai ASI booster, namun hasil penelitiannya tidak konsisten dan efek sampingnya perlu diperhatikan.",
    pros: ["Banyak tersedia dalam produk ASI booster"],
    cons: ["Bukti efektivitas tidak konsisten", "Efek samping lebih sering dilaporkan dibanding bahan lain"],
    sideEffects: ["Gangguan pencernaan", "Bau seperti sirup maple pada keringat/urin", "Dapat menurunkan gula darah"],
    contraindications: [
      { flag: "ci_legume", reason: "Alergi kacang/polong-polongan: risiko reaksi silang" },
      { flag: "ci_glucose", reason: "Sedang minum obat diabetes: dapat menurunkan gula darah" },
      { flag: "ci_bleed", reason: "Sedang minum pengencer darah: kemungkinan interaksi" },
    ],
    stopWhen: "Hentikan bila muncul sesak, ruam, diare, atau gejala gula darah rendah, lalu cari bantuan medis.",
    refs: ["REF-004 (contoh)", "REF-021 (contoh)"],
    reviewedAt: "—",
    status: "review",
  },
  {
    id: "ING-003",
    name: "Daun bangun-bangun",
    synonyms: ["Torbangun", "Coleus amboinicus", "Plectranthus amboinicus"],
    evidence: "sangat terbatas",
    summary: "Digunakan secara tradisional di Indonesia untuk ibu menyusui. Data penelitian pada manusia masih sangat terbatas.",
    pros: ["Dikenal luas secara tradisional di Indonesia"],
    cons: ["Bukti ilmiah pada manusia sangat terbatas"],
    sideEffects: ["Belum banyak data efek samping yang dilaporkan"],
    contraindications: [{ flag: "ci_bleed", reason: "Sedang minum pengencer darah: data keamanan belum cukup" }],
    stopWhen: "Hentikan bila muncul keluhan baru pada Mama atau si kecil.",
    refs: ["REF-030 (contoh)"],
    reviewedAt: "—",
    status: "draft",
  },
];

export type RuleAction = "urgent" | "soon" | "factor" | "exclude" | "need_info";
export type Rule = {
  id: string;
  /** flag yang memicu aturan ini */
  when: string;
  priority: number;
  action: RuleAction;
  title: string;
  detail: string;
  status: "draft" | "review" | "approved";
  version: number;
  source: string;
};

/** Aturan klinis CONTOH (deterministik). AI tidak dapat mengubah hasil aturan ini. */
export const RULES: Rule[] = [
  { id: "RULE-001", when: "urgent", priority: 100, action: "urgent", title: "Tanda bahaya: perlu pertolongan segera", detail: "Hentikan jalur rekomendasi booster. Arahkan ke IGD/fasilitas kesehatan terdekat sekarang.", status: "review", version: 1, source: "Clinical playbook forMama (menunggu)" },
  { id: "RULE-002", when: "soon", priority: 90, action: "soon", title: "Perlu diperiksa tenaga kesehatan dalam 24 jam", detail: "Hentikan jalur rekomendasi booster. Arahkan konsultasi dokter/bidan/konselor laktasi hari ini.", status: "review", version: 1, source: "Clinical playbook forMama (menunggu)" },
  { id: "RULE-010", when: "removal", priority: 60, action: "factor", title: "Frekuensi pengosongan payudara belum optimal", detail: "Produksi ASI mengikuti seberapa sering payudara dikosongkan. Ini prioritas pertama sebelum mempertimbangkan booster.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-011", when: "latch", priority: 55, action: "factor", title: "Kemungkinan pelekatan belum optimal", detail: "Nyeri berkepanjangan dapat menandakan pelekatan yang perlu dinilai langsung oleh konselor laktasi.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-012", when: "transfer", priority: 55, action: "factor", title: "Kemungkinan transfer ASI belum efektif", detail: "Perlu penilaian langsung, misalnya pengamatan sesi menyusu dan berat badan si kecil.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-013", when: "flange", priority: 50, action: "factor", title: "Ukuran corong pompa perlu dicek", detail: "Corong yang tidak pas dapat membuat pumping sakit dan output kurang optimal.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-014", when: "pump_perf", priority: 30, action: "factor", title: "Performa pompa perlu diperhatikan", detail: "Beberapa pompa wearable kurang efektif untuk membangun produksi pada sebagian Mama.", status: "draft", version: 1, source: "Contoh" },
  { id: "RULE-015", when: "med_supply", priority: 45, action: "factor", title: "Ada obat yang dapat menurunkan produksi ASI", detail: "Diskusikan alternatif dengan dokter. Jangan menghentikan obat resep tanpa konsultasi.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-016", when: "hormonal", priority: 40, action: "factor", title: "Faktor hormonal/medis perlu dievaluasi", detail: "Kondisi ini dapat berhubungan dengan produksi ASI dan sebaiknya dievaluasi dokter.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-017", when: "tissue", priority: 40, action: "factor", title: "Kemungkinan faktor jaringan payudara", detail: "Perlu evaluasi langsung oleh konselor laktasi/dokter untuk rencana yang realistis.", status: "draft", version: 1, source: "Contoh" },
  { id: "RULE-030", when: "ci_legume", priority: 80, action: "exclude", title: "Kontraindikasi: alergi polong-polongan", detail: "Bahan dengan risiko reaksi silang tidak direkomendasikan.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-031", when: "ci_glucose", priority: 80, action: "exclude", title: "Kontraindikasi: obat penurun gula darah", detail: "Bahan yang dapat menurunkan gula darah tidak direkomendasikan.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-032", when: "ci_bleed", priority: 80, action: "exclude", title: "Kontraindikasi: obat pengencer darah", detail: "Bahan dengan kemungkinan interaksi tidak direkomendasikan.", status: "review", version: 1, source: "Contoh" },
  { id: "RULE-040", when: "unknown", priority: 70, action: "need_info", title: "Informasi keamanan belum lengkap", detail: "Jika informasi penting belum diketahui, sistem tidak mengasumsikan aman dan tidak memberikan rekomendasi bahan aktif.", status: "review", version: 1, source: "Brief §4" },
];
