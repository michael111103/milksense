"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MODULE_LABEL, QUESTIONS, type Module, type Question } from "@/lib/bank";
import { INGREDIENTS, RULES, type Rule } from "@/lib/knowledge";
import {
  IAlert, IBell, IBox, ICheck, IChevron, IClipboard, IClose, IEye, IHeartMsg, IHistory, IHome, ILeaf, IMenu,
  IOut, IPlus, IQuestion, ISearch, IShield, IStamp, IStar, IUndo, IUsers,
} from "./icons";

type Tab = "dashboard" | "pertanyaan" | "aturan" | "bahan" | "produk" | "persetujuan" | "assessment" | "masukan" | "tim" | "log";
type Icon = (p: { className?: string }) => JSX.Element;

const NAV: { group: string; items: [Tab, string, Icon][] }[] = [
  { group: "Utama", items: [["dashboard", "Dashboard", IHome]] },
  {
    group: "Konten klinis",
    items: [
      ["pertanyaan", "Pertanyaan", IQuestion],
      ["aturan", "Aturan klinis", IShield],
      ["bahan", "Bahan aktif", ILeaf],
      ["produk", "Produk", IBox],
    ],
  },
  { group: "Tata kelola", items: [["persetujuan", "Persetujuan & versi", IStamp], ["log", "Log aktivitas", IHistory]] },
  { group: "Pengguna", items: [["assessment", "Assessment", IClipboard], ["masukan", "Masukan", IHeartMsg], ["tim", "Tim & akses", IUsers]] },
];
const ALL = NAV.flatMap((g) => g.items);
const titleOf = (t: Tab) => ALL.find(([k]) => k === t)?.[1] ?? "";

type Change = { id: string; entity: string; entityId: string; title: string; author: string; status: "review" | "approved" | "rejected" | "rolled_back"; version: number; at: string };
const SEED_CHANGES: Change[] = [
  { id: "c1", entity: "Aturan", entityId: "RULE-013", title: "Ubah ambang nyeri pumping menjadi 'sakit sepanjang sesi'", author: "Reviewer klinis", status: "review", version: 2, at: "17 Des 2026 10.12" },
  { id: "c2", entity: "Bahan aktif", entityId: "ING-001", title: "Tambah 2 referensi uji klinis daun kelor", author: "Tim klinis", status: "review", version: 2, at: "17 Des 2026 09.40" },
  { id: "c3", entity: "Pertanyaan", entityId: "dbf_freq", title: "Perjelas kalimat frekuensi menyusu", author: "Tim klinis", status: "approved", version: 1, at: "16 Des 2026 15.02" },
  { id: "c4", entity: "Aturan", entityId: "RULE-004", title: "Tambah demam di atas 38°C sebagai tanda bahaya", author: "Reviewer klinis", status: "approved", version: 3, at: "15 Des 2026 13.20" },
];
const ASSESS = [
  { id: "A-1042", tier: "Milk Supply Insight", status: "Selesai", method: "Kombinasi", factors: 3, safety: "Aman", at: "17 Des 14.20" },
  { id: "A-1041", tier: "Milk Check", status: "Dihentikan", method: "DBF", factors: 0, safety: "Periksa 24 jam", at: "17 Des 13.05" },
  { id: "A-1040", tier: "Booster Match", status: "Selesai", method: "Pumping", factors: 2, safety: "Aman", at: "17 Des 11.48" },
  { id: "A-1039", tier: "Milk Check", status: "Belum selesai", method: "Pumping", factors: 1, safety: "Aman", at: "17 Des 09.31" },
  { id: "A-1038", tier: "Booster Match", status: "Selesai", method: "DBF", factors: 2, safety: "Aman", at: "17 Des 08.14" },
  { id: "A-1037", tier: "Milk Check", status: "Dihentikan", method: "Kombinasi", factors: 0, safety: "Segera ke IGD", at: "16 Des 22.40" },
];
const PRODUCTS = [
  { id: "P-01", brand: "Contoh Merek A", name: "Kapsul daun kelor", origin: "Indonesia", reg: "BPOM", ingredients: ["Daun kelor"], verified: true },
  { id: "P-02", brand: "Contoh Merek B", name: "Teh pelancar ASI", origin: "Indonesia", reg: "BPOM", ingredients: ["Fenugreek", "Daun kelor"], verified: false },
  { id: "P-03", brand: "Contoh Merek C", name: "Lactation capsules", origin: "Amerika Serikat", reg: "Izin negara asal", ingredients: ["Fenugreek"], verified: false },
];
const FEEDBACK = [
  { id: "F-21", rating: 5, tier: "Milk Supply Insight", text: "Penjelasannya runtut, saya jadi tahu harus perbaiki flange dulu sebelum beli booster.", at: "17 Des 15.02" },
  { id: "F-20", rating: 4, tier: "Booster Match", text: "Hasilnya jelas. Mungkin bisa ditambah contoh jadwal pumping.", at: "17 Des 12.30" },
  { id: "F-19", rating: 5, tier: "Milk Check", text: "Terima kasih sudah diarahkan ke bidan, ternyata memang perlu diperiksa.", at: "16 Des 20.11" },
  { id: "F-18", rating: 3, tier: "Milk Check", text: "Pertanyaannya agak banyak buat saya yang sambil gendong bayi.", at: "16 Des 09.45" },
];
const TEAM = [
  { name: "Admin forMama", email: "admin@formamacare.com", role: "Admin", last: "Baru saja" },
  { name: "Reviewer klinis 1", email: "reviewer1@formamacare.com", role: "Reviewer klinis", last: "1 jam lalu" },
  { name: "Konselor laktasi", email: "konselor@formamacare.com", role: "Editor konten", last: "Kemarin" },
  { name: "Tim support", email: "support@formamacare.com", role: "Support", last: "2 hari lalu" },
];
const ROLES: [string, boolean[]][] = [
  ["Admin", [true, true, true, true, true]],
  ["Reviewer klinis", [true, true, true, false, false]],
  ["Editor konten", [true, false, false, false, false]],
  ["Support", [false, false, false, true, false]],
];
const PERMS = ["Ubah konten klinis", "Setujui perubahan", "Kembalikan versi", "Lihat assessment", "Kelola tim"];
const WEEK = [
  ["Sen", 14, 3], ["Sel", 18, 4], ["Rab", 16, 2], ["Kam", 22, 5], ["Jum", 19, 3], ["Sab", 26, 4], ["Min", 18, 6],
] as const;

const STATUS: Record<string, string> = { draft: "bg-cream text-ink-soft", review: "bg-amber-wash text-amber", approved: "bg-sage/60 text-sage-deep", rejected: "bg-alert-wash text-alert", rolled_back: "bg-sky text-sky-deep" };
const STATUS_LABEL: Record<string, string> = { draft: "Draft", review: "Menunggu review", approved: "Disetujui", rejected: "Ditolak", rolled_back: "Dikembalikan" };
const Badge = ({ s }: { s: string }) => <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[12.5px] font-medium ${STATUS[s] ?? "bg-cream"}`}>{STATUS_LABEL[s] ?? s}</span>;
const TIER_TONE: Record<string, string> = { "Milk Check": "bg-cream text-ink-soft", "Booster Match": "bg-coral-wash text-coral-deep", "Milk Supply Insight": "bg-sky text-sky-deep" };

const btn = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-coral px-5 text-[15px] font-medium text-white transition hover:bg-coral-deep";
const btnSoft = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-coral/40 bg-white px-5 text-[15px] font-medium text-coral-deep transition hover:border-coral hover:bg-coral-wash";
const card = "rounded-[24px] border border-coral/15 bg-white";

export function Admin() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [drawer, setDrawer] = useState(false);
  const [changes, setChanges] = useState<Change[]>(SEED_CHANGES);
  const [editQ, setEditQ] = useState<Question | null>(null);
  const [editR, setEditR] = useState<Rule | null>(null);
  const [toast, setToast] = useState("");
  const [log, setLog] = useState<{ who: string; what: string; at: string }[]>([
    { who: "Reviewer klinis 1", what: "Menyetujui perubahan RULE-004 (v3)", at: "15 Des 13.20" },
    { who: "Konselor laktasi", what: "Mengajukan perubahan ING-001", at: "17 Des 09.40" },
    { who: "Admin forMama", what: "Menambahkan anggota tim: Tim support", at: "14 Des 10.05" },
    { who: "Tim support", what: "Membuka assessment A-1037 (identitas disamarkan)", at: "16 Des 22.52" },
  ]);

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1) as Tab;
      if (ALL.some(([t]) => t === h)) setTab(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    if (!drawer) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [drawer]);

  const go = (t: Tab) => {
    setTab(t);
    setDrawer(false);
    history.replaceState(null, "", `#${t}`);
    window.scrollTo({ top: 0 });
  };
  const note = (what: string) => setLog((l) => [{ who: "Anda", what, at: "Baru saja" }, ...l]);
  const propose = (entity: string, entityId: string, title: string) => {
    setChanges((c) => [{ id: crypto.randomUUID(), entity, entityId, title, author: "Anda", status: "review", version: 2, at: "Baru saja" }, ...c]);
    note(`Mengajukan perubahan ${entityId}`);
    setToast("Perubahan diajukan. Berlaku setelah disetujui reviewer klinis.");
  };
  const decide = (id: string, status: Change["status"]) => {
    const c = changes.find((x) => x.id === id);
    setChanges((cs) => cs.map((x) => (x.id === id ? { ...x, status } : x)));
    if (c) note(`${status === "approved" ? "Menyetujui" : status === "rolled_back" ? "Mengembalikan" : "Menolak"} perubahan ${c.entityId}`);
    setToast(status === "approved" ? "Disetujui dan tercatat di riwayat versi." : status === "rolled_back" ? "Dikembalikan ke versi sebelumnya." : "Perubahan ditolak.");
  };
  const pending = changes.filter((c) => c.status === "review").length;

  const side = (
    <>
      <div className="flex items-center justify-between px-6 pb-4 pt-6">
        <button onClick={() => go("dashboard")} className="text-left">
          <span className="block font-serif text-[22px] font-semibold tracking-[-0.02em]">MilkSense</span>
          <span className="mt-0.5 inline-flex rounded-full bg-coral-wash px-2.5 py-0.5 text-[12px] font-medium text-coral-deep">Admin klinis</span>
        </button>
        <button onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-coral-wash lg:hidden" aria-label="Tutup menu"><IClose /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map((g) => (
          <div key={g.group} className="mt-4 first:mt-1">
            <p className="px-4 pb-1.5 text-[12.5px] text-ink-soft/80">{g.group}</p>
            {g.items.map(([t, l, Ic]) => {
              const on = tab === t;
              return (
                <button key={t} onClick={() => go(t)} aria-current={on ? "page" : undefined} className={`mb-0.5 flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] transition ${on ? "bg-coral text-white" : "text-ink hover:bg-coral-wash hover:text-coral-deep"}`}>
                  <Ic className={`h-5 w-5 shrink-0 ${on ? "text-white" : "text-coral"}`} />
                  <span className="flex-1">{l}</span>
                  {t === "persetujuan" && pending > 0 && <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[12px] font-medium ${on ? "bg-white text-coral-deep" : "bg-coral text-white"}`}>{pending}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-coral/15 px-3 py-4">
        <div className="mb-2 flex items-center gap-3 rounded-2xl bg-milk px-3 py-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-coral-soft font-serif text-[16px] text-coral-deep">AF</span>
          <span className="min-w-0"><b className="block truncate text-[14.5px] font-medium">Admin forMama</b><span className="block truncate text-[12.5px] text-ink-soft">Admin</span></span>
        </div>
        <Link href="/" className="flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] hover:bg-coral-wash"><IEye className="h-5 w-5 text-coral" /> Lihat aplikasi</Link>
        <button onClick={() => setToast("Keluar aktif di versi MVP.")} className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] hover:bg-coral-wash"><IOut className="h-5 w-5 text-coral" /> Keluar</button>
      </div>
    </>
  );

  return (
    <div className="min-h-[100svh] bg-milk lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="hidden border-r border-coral/15 bg-white lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:flex-col">{side}</aside>

      {/* Drawer mobile */}
      <div className={`fixed inset-0 z-40 lg:hidden ${drawer ? "" : "pointer-events-none"}`} aria-hidden={!drawer}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute inset-y-0 left-0 flex w-[86%] max-w-[320px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${drawer ? "translate-x-0" : "-translate-x-full"}`} role="dialog" aria-modal="true" aria-label="Menu admin">{side}</aside>
      </div>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-coral/15 bg-milk/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 md:px-8 lg:px-10">
            <button onClick={() => setDrawer(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-coral/20 bg-white lg:hidden" aria-label="Buka menu"><IMenu /></button>
            <div className="min-w-0 flex-1">
              <p className="hidden text-[13px] text-ink-soft sm:block">Admin klinis <IChevron className="inline h-3.5 w-3.5" /> {titleOf(tab)}</p>
              <p className="truncate font-serif text-[19px] font-semibold sm:hidden">{titleOf(tab)}</p>
            </div>
            <label className="hidden h-11 w-[300px] items-center gap-2 rounded-full border border-coral/20 bg-white px-4 text-ink-soft focus-within:border-coral md:flex">
              <ISearch className="h-[18px] w-[18px]" />
              <input placeholder="Cari pertanyaan, aturan, bahan…" className="w-full bg-transparent text-[14.5px] text-ink outline-none placeholder:text-ink-soft/70" />
            </label>
            <button onClick={() => go("persetujuan")} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-coral/20 bg-white" aria-label={`${pending} perubahan menunggu persetujuan`}>
              <IBell />
              {pending > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-medium text-white">{pending}</span>}
            </button>
          </div>
        </header>

        <main className="px-4 py-6 md:px-8 lg:px-10 lg:py-8">
          <p className="mb-6 flex items-start gap-2 rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] leading-snug text-amber">
            <IAlert className="mt-px h-[18px] w-[18px] shrink-0" />
            Prototype admin: data di sini contoh dan perubahan belum disimpan permanen. Alur ajukan → review → setujui → versi → kembalikan sudah bisa dicoba.
          </p>

          {tab === "dashboard" && <Dashboard changes={changes} pending={pending} go={go} decide={decide} />}

          {tab === "pertanyaan" && <Questions onEdit={setEditQ} onAdd={() => setToast("Form pertanyaan baru (prototype).")} />}

          {tab === "aturan" && (
            <>
              <Head title="Aturan klinis" sub="Aturan tetap untuk tanda bahaya, faktor, kontraindikasi, dan rujukan. AI tidak dapat mengubah hasil aturan." action="Tambah aturan" onAction={() => setToast("Form aturan baru (prototype).")} />
              <div className="mt-6 grid gap-3">
                {[...RULES].sort((a, b) => b.priority - a.priority).map((r) => (
                  <div key={r.id} className={`${card} flex flex-wrap items-start gap-4 p-5`}>
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${r.action === "urgent" || r.action === "soon" ? "bg-alert-wash text-alert" : r.action === "exclude" ? "bg-amber-wash text-amber" : "bg-sky text-sky-deep"}`}>
                      {r.action === "urgent" || r.action === "soon" ? <IAlert /> : <IShield />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-ink-soft"><span className="font-mono">{r.id}</span> · prioritas {r.priority} · jika <span className="font-mono">{r.when}</span> → {r.action}</p>
                      <p className="mt-1 text-[16px] font-medium">{r.title}</p>
                      <p className="mt-0.5 text-[14px] text-ink-soft">{r.detail}</p>
                      <p className="mt-1.5 text-[12.5px] text-ink-soft">Sumber: {r.source} · v{r.version}</p>
                    </div>
                    <div className="flex items-center gap-3"><Badge s={r.status} /><button onClick={() => setEditR(r)} className="text-[14.5px] font-medium text-coral-deep hover:underline">Edit</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "bahan" && (
            <>
              <Head title="Bahan aktif" sub="Profil, tingkat bukti, efek samping, kontraindikasi, interaksi, dan referensi. Dosis yang diteliti hanya untuk internal." action="Tambah bahan" onAction={() => setToast("Form bahan aktif baru (prototype).")} />
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {INGREDIENTS.map((g) => (
                  <div key={g.id} className={`${card} flex flex-col p-5`}>
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/70 text-sage-deep"><ILeaf /></span>
                      <div className="min-w-0 flex-1"><p className="font-mono text-[12.5px] text-ink-soft">{g.id}</p><h2 className="font-serif text-[21px] leading-tight">{g.name}</h2></div>
                      <Badge s={g.status} />
                    </div>
                    <p className="mt-3 text-[14px] text-ink-soft">Bukti: {g.evidence}</p>
                    <p className="mt-2 text-[14.5px] leading-relaxed">{g.summary}</p>
                    <p className="mt-3 text-[13.5px]"><span className="font-medium">Kontraindikasi:</span> {g.contraindications.length ? g.contraindications.map((c) => c.reason).join("; ") : "belum ada yang tercatat"}</p>
                    <p className="mt-1 text-[13.5px]"><span className="font-medium">Dosis yang diteliti (internal):</span> <span className="text-ink-soft">diisi tim klinis</span></p>
                    <button onClick={() => propose("Bahan aktif", g.id, `Perbarui profil ${g.name}`)} className={`${btnSoft} mt-4 self-start`}>Ajukan perubahan</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "produk" && (
            <>
              <Head title="Produk" sub="Produk merek Indonesia dan luar negeri dicocokkan berdasarkan bahan aktif. Komposisi dan status registrasi diverifikasi tim forMama." action="Tambah produk" onAction={() => setToast("Form produk baru (prototype).")} />
              <div className="mt-6 grid gap-3 md:hidden">
                {PRODUCTS.map((p) => (
                  <div key={p.id} className={`${card} p-4`}>
                    <div className="flex items-start justify-between gap-3"><div><p className="font-medium">{p.brand}</p><p className="text-[14px] text-ink-soft">{p.name}</p></div>{p.verified ? <Badge s="approved" /> : <Badge s="review" />}</div>
                    <p className="mt-3 text-[13.5px] text-ink-soft">{p.origin} · {p.reg} · {p.ingredients.join(", ")}</p>
                  </div>
                ))}
              </div>
              <Table className="hidden md:block" head={["Produk", "Asal", "Registrasi", "Bahan aktif", "Verifikasi"]}>
                {PRODUCTS.map((p) => (
                  <tr key={p.id} className="border-b border-coral/10 last:border-0">
                    <td className="px-5 py-4"><span className="font-medium">{p.brand}</span><span className="block text-ink-soft">{p.name}</span></td>
                    <td className="px-5 py-4">{p.origin}</td>
                    <td className="px-5 py-4">{p.reg}</td>
                    <td className="px-5 py-4">{p.ingredients.join(", ")}</td>
                    <td className="px-5 py-4">{p.verified ? <Badge s="approved" /> : <Badge s="review" />}</td>
                  </tr>
                ))}
              </Table>
              <p className="mt-3 text-[13.5px] text-ink-soft">Product matching lengkap dikerjakan bersama demo end-to-end.</p>
            </>
          )}

          {tab === "persetujuan" && <Approvals changes={changes} decide={decide} />}

          {tab === "assessment" && (
            <>
              <Head title="Assessment" sub="Riwayat assessment pengguna. Identitas disamarkan; tim hanya melihat yang diperlukan." />
              <div className="mt-6 grid gap-3 md:hidden">
                {ASSESS.map((a) => (
                  <div key={a.id} className={`${card} p-4`}>
                    <div className="flex items-center justify-between gap-3"><span className="font-mono text-[13px]">{a.id}</span><span className={`rounded-full px-3 py-1 text-[12.5px] ${TIER_TONE[a.tier]}`}>{a.tier}</span></div>
                    <p className="mt-2 text-[15px]">{a.method} · {a.factors} faktor · <span className={a.safety === "Aman" ? "text-sage-deep" : "text-alert"}>{a.safety}</span></p>
                    <p className="mt-1 text-[13px] text-ink-soft">{a.status} · {a.at}</p>
                  </div>
                ))}
              </div>
              <Table className="hidden md:block" head={["ID", "Paket", "Cara menyusui", "Keamanan", "Faktor", "Status", "Waktu"]}>
                {ASSESS.map((a) => (
                  <tr key={a.id} className="border-b border-coral/10 last:border-0">
                    <td className="px-5 py-4 font-mono text-[13px]">{a.id}</td>
                    <td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-[12.5px] ${TIER_TONE[a.tier]}`}>{a.tier}</span></td>
                    <td className="px-5 py-4">{a.method}</td>
                    <td className="px-5 py-4"><span className={a.safety === "Aman" ? "text-sage-deep" : "text-alert"}>{a.safety}</span></td>
                    <td className="px-5 py-4 tabular-nums">{a.factors}</td>
                    <td className="px-5 py-4">{a.status}</td>
                    <td className="px-5 py-4 text-ink-soft">{a.at}</td>
                  </tr>
                ))}
              </Table>
            </>
          )}

          {tab === "masukan" && (
            <>
              <Head title="Masukan" sub="Penilaian kejelasan hasil dari Mama setelah membaca hasil." />
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                <Stat icon={<IStar />} label="Rata-rata kejelasan" value="4,6 / 5" sub="dari 12 masukan" />
                <Stat icon={<IHeartMsg />} label="Masukan minggu ini" value="12" sub="naik 4 dari minggu lalu" tone="bg-sky text-sky-deep" />
                <Stat icon={<IAlert />} label="Perlu ditindaklanjuti" value="1" sub="nilai 3 atau kurang" tone="bg-amber-wash text-amber" />
              </div>
              <div className="mt-6 grid gap-3">
                {FEEDBACK.map((f) => (
                  <div key={f.id} className={`${card} p-5`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex gap-0.5 text-coral" aria-label={`${f.rating} dari 5`}>{[1, 2, 3, 4, 5].map((i) => <IStar key={i} className={`h-4 w-4 ${i <= f.rating ? "fill-coral" : "text-coral/30"}`} />)}</span>
                      <span className="text-[13px] text-ink-soft">{f.id} · {f.tier} · {f.at}</span>
                    </div>
                    <p className="mt-2 text-[15.5px] leading-relaxed">{f.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "tim" && (
            <>
              <Head title="Tim & akses" sub="Setiap anggota hanya bisa melakukan yang sesuai perannya. Semua aksi tercatat di log aktivitas." action="Undang anggota" onAction={() => setToast("Undangan anggota aktif di versi MVP.")} />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {TEAM.map((m) => (
                  <div key={m.email} className={`${card} flex items-center gap-4 p-4`}>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-coral-soft font-serif text-[17px] text-coral-deep">{m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
                    <span className="min-w-0 flex-1"><b className="block truncate font-medium">{m.name}</b><span className="block truncate text-[13.5px] text-ink-soft">{m.email}</span></span>
                    <span className="text-right"><span className="block rounded-full bg-milk px-3 py-1 text-[12.5px] font-medium">{m.role}</span><span className="mt-1 block text-[12px] text-ink-soft">{m.last}</span></span>
                  </div>
                ))}
              </div>
              <h2 className="mt-10 font-serif text-[22px]">Hak akses per peran</h2>
              <Table head={["Peran", ...PERMS]} className="mt-4" min="min-w-[760px]">
                {ROLES.map(([r, ps]) => (
                  <tr key={r} className="border-b border-coral/10 last:border-0">
                    <td className="px-5 py-4 font-medium">{r}</td>
                    {ps.map((p, i) => (
                      <td key={i} className="px-5 py-4">
                        {p ? <span className="grid h-7 w-7 place-items-center rounded-full bg-sage/70 text-sage-deep" aria-label="Boleh"><ICheck className="h-4 w-4" /></span> : <span className="block h-1 w-4 rounded-full bg-ink/15" aria-label="Tidak" />}
                      </td>
                    ))}
                  </tr>
                ))}
              </Table>
            </>
          )}

          {tab === "log" && (
            <>
              <Head title="Log aktivitas" sub="Catatan siapa mengubah, menyetujui, atau membuka apa. Tidak bisa dihapus dari admin." />
              <ol className={`${card} mt-6 p-2`}>
                {log.map((e, i) => (
                  <li key={i} className="flex items-start gap-4 rounded-2xl px-3 py-3.5 hover:bg-milk">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral-wash text-coral"><IHistory className="h-[18px] w-[18px]" /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[15px]">{e.what}</span><span className="block text-[13px] text-ink-soft">{e.who} · {e.at}</span></span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </main>
      </div>

      {editQ && (
        <Modal title={`Edit pertanyaan ${editQ.id}`} onClose={() => setEditQ(null)} onSave={() => { propose("Pertanyaan", editQ.id, "Ubah kalimat/pilihan jawaban"); setEditQ(null); }}>
          <Field label="Pertanyaan"><textarea defaultValue={editQ.prompt} rows={2} className="inp" /></Field>
          {editQ.options.length > 0 && (
            <Field label="Pilihan jawaban & flag klinis">
              <div className="space-y-2">
                {editQ.options.map((o) => (
                  <div key={o.v} className="flex gap-2">
                    <input defaultValue={o.label} className="inp flex-1" />
                    <input defaultValue={o.flag ?? ""} placeholder="flag" className="inp !w-[120px] font-mono text-[13px]" />
                  </div>
                ))}
              </div>
            </Field>
          )}
        </Modal>
      )}
      {editR && (
        <Modal title={`Edit aturan ${editR.id}`} onClose={() => setEditR(null)} onSave={() => { propose("Aturan", editR.id, `Ubah ${editR.title}`); setEditR(null); }}>
          <Field label="Judul"><input defaultValue={editR.title} className="inp" /></Field>
          <Field label="Jika flag"><input defaultValue={editR.when} className="inp font-mono" /></Field>
          <Field label="Penjelasan untuk pengguna"><textarea defaultValue={editR.detail} rows={3} className="inp" /></Field>
          <Field label="Sumber / referensi"><input defaultValue={editR.source} className="inp" /></Field>
        </Modal>
      )}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div className="pop rounded-full bg-ink px-5 py-3 text-center text-[14.5px] text-white shadow-lg">{toast}</div>
        </div>
      )}
      <style>{`.inp{width:100%;border:1px solid rgba(233,113,97,.3);border-radius:16px;padding:10px 14px;font-size:15px;background:#fff}.inp:focus{outline:none;border-color:#E97161;box-shadow:0 0 0 4px #FCEDEA}`}</style>
    </div>
  );
}

function Dashboard({ changes, pending, go, decide }: { changes: Change[]; pending: number; go: (t: Tab) => void; decide: (id: string, s: Change["status"]) => void }) {
  const max = Math.max(...WEEK.map(([, a, b]) => a + b));
  const total = WEEK.reduce((n, [, a, b]) => n + a + b, 0);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] leading-tight md:text-[34px]">Halo, tim forMama</h1>
          <p className="mt-1 text-[15px] text-ink-soft">Ringkasan MilkSense hari ini, Kamis 17 Desember 2026.</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button onClick={() => go("pertanyaan")} className={btnSoft}><IPlus className="h-4 w-4" /> <span className="sm:hidden">Pertanyaan</span><span className="hidden sm:inline">Tambah pertanyaan</span></button>
          <button onClick={() => go("persetujuan")} className={btn}><IStamp className="h-[18px] w-[18px]" /> Tinjau{pending > 0 ? ` (${pending})` : ""}<span className="hidden sm:inline">&nbsp;perubahan</span></button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat icon={<IClipboard />} label="Assessment hari ini" value="24" sub="18 selesai, 6 berjalan" />
        <Stat icon={<IAlert />} label="Dihentikan karena keamanan" value="3" sub="diarahkan ke tenaga kesehatan" tone="bg-alert-wash text-alert" />
        <Stat icon={<IStamp />} label="Menunggu persetujuan" value={String(pending)} sub="perubahan konten klinis" tone="bg-amber-wash text-amber" />
        <Stat icon={<IStar />} label="Kejelasan hasil" value="4,6 / 5" sub="dari 12 masukan" tone="bg-sky text-sky-deep" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className={`${card} p-5 md:p-6`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-[22px]">Assessment 7 hari terakhir</h2>
            <p className="text-[14px] text-ink-soft"><b className="font-medium text-ink tabular-nums">{total}</b> assessment</p>
          </div>
          <div className="mt-6 flex h-[200px] items-end gap-3 md:gap-5">
            {WEEK.map(([d, ok, stop]) => (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[12.5px] tabular-nums text-ink-soft">{ok + stop}</span>
                <div className="flex w-full max-w-[44px] flex-col overflow-hidden rounded-xl" style={{ height: `${((ok + stop) / max) * 100}%` }} title={`${d}: ${ok} selesai, ${stop} dihentikan`}>
                  <span className="block bg-alert/70" style={{ flex: stop }} />
                  <span className="block bg-coral" style={{ flex: ok }} />
                </div>
                <span className="text-[13px] text-ink-soft">{d}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-5 text-[13.5px] text-ink-soft">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-[4px] bg-coral" /> Selesai</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-[4px] bg-alert/70" /> Dihentikan karena keamanan</span>
          </div>
        </section>

        <section className={`${card} p-5 md:p-6`}>
          <h2 className="font-serif text-[22px]">Paket yang dipilih</h2>
          <p className="mt-1 text-[14px] text-ink-soft">7 hari terakhir</p>
          <ul className="mt-5 space-y-5">
            {[
              ["Milk Check", 58, "bg-ink/25"],
              ["Booster Match", 27, "bg-coral"],
              ["Milk Supply Insight", 15, "bg-sky-deep"],
            ].map(([l, v, c]) => (
              <li key={l as string}>
                <div className="flex justify-between text-[14.5px]"><span>{l}</span><span className="tabular-nums text-ink-soft">{v}%</span></div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-milk"><div className={`h-full rounded-full ${c}`} style={{ width: `${v}%` }} /></div>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-coral/15 pt-5 text-[14px]">
            <p><span className="block text-ink-soft">Upgrade ke Insight</span><b className="font-serif text-[22px] font-normal">9</b></p>
            <p><span className="block text-ink-soft">Rata-rata durasi</span><b className="font-serif text-[22px] font-normal">8 mnt</b></p>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section className={`${card} p-5 md:p-6`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-[22px]">Menunggu persetujuan</h2>
            <button onClick={() => go("persetujuan")} className="text-[14px] font-medium text-coral-deep hover:underline">Lihat semua</button>
          </div>
          <ul className="mt-3 divide-y divide-coral/10">
            {changes.filter((c) => c.status === "review").length === 0 && <li className="py-6 text-[14.5px] text-ink-soft">Semua perubahan sudah ditinjau.</li>}
            {changes.filter((c) => c.status === "review").slice(0, 3).map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{c.title}</span><span className="block text-[13px] text-ink-soft">{c.entity} {c.entityId} · {c.author}</span></span>
                <span className="flex gap-2">
                  <button onClick={() => decide(c.id, "approved")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-coral px-4 text-[13.5px] font-medium text-white hover:bg-coral-deep"><ICheck className="h-4 w-4" /> Setujui</button>
                  <button onClick={() => decide(c.id, "rejected")} className="inline-flex h-9 items-center rounded-full border border-coral/30 px-4 text-[13.5px] hover:bg-coral-wash">Tolak</button>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${card} p-5 md:p-6`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-[22px]">Assessment terbaru</h2>
            <button onClick={() => go("assessment")} className="text-[14px] font-medium text-coral-deep hover:underline">Lihat semua</button>
          </div>
          <ul className="mt-3 divide-y divide-coral/10">
            {ASSESS.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3.5">
                <span className="min-w-0"><span className="block text-[15px]"><span className="font-mono text-[13px]">{a.id}</span> · {a.method}</span><span className="block text-[13px] text-ink-soft">{a.tier} · {a.at}</span></span>
                <span className={`shrink-0 rounded-full px-3 py-1 text-[12.5px] ${a.safety === "Aman" ? "bg-sage/60 text-sage-deep" : "bg-alert-wash text-alert"}`}>{a.safety}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className={`${card} mt-4 p-5 md:p-6`}>
        <h2 className="font-serif text-[22px]">Konten klinis</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            ["pertanyaan", "Pertanyaan", QUESTIONS.length, IQuestion],
            ["aturan", "Aturan klinis", RULES.length, IShield],
            ["bahan", "Bahan aktif", INGREDIENTS.length, ILeaf],
            ["produk", "Produk", PRODUCTS.length, IBox],
          ] as [Tab, string, number, Icon][]).map(([t, l, n, Ic]) => (
            <button key={t} onClick={() => go(t)} className="group flex items-center gap-3 rounded-2xl bg-milk p-4 text-left transition hover:bg-coral-wash">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-coral"><Ic /></span>
              <span className="min-w-0 flex-1"><b className="block font-serif text-[24px] font-normal leading-none tabular-nums">{n}</b><span className="mt-1 block text-[13.5px] text-ink-soft">{l}</span></span>
              <IChevron className="h-4 w-4 text-coral opacity-0 transition group-hover:opacity-100" />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function Questions({ onEdit, onAdd }: { onEdit: (q: Question) => void; onAdd: () => void }) {
  const [mod, setMod] = useState<Module | "all">("all");
  const [q, setQ] = useState("");
  const mods = useMemo(() => Array.from(new Set(QUESTIONS.map((x) => x.module))), []);
  const list = QUESTIONS.filter((x) => (mod === "all" || x.module === mod) && (!q || (x.prompt + x.id).toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <Head title="Pertanyaan" sub="Ubah kalimat, pilihan jawaban, percabangan, dan paket minimal tanpa deploy kode." action="Tambah pertanyaan" onAction={onAdd} />
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex h-11 items-center gap-2 rounded-full border border-coral/20 bg-white px-4 text-ink-soft focus-within:border-coral md:w-[280px]">
          <ISearch className="h-[18px] w-[18px]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari pertanyaan" className="w-full bg-transparent text-[14.5px] text-ink outline-none" />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {(["all", ...mods] as (Module | "all")[]).map((m) => (
            <button key={m} onClick={() => setMod(m)} className={`h-10 shrink-0 rounded-full px-4 text-[14px] transition ${mod === m ? "bg-ink text-white" : "border border-coral/20 bg-white hover:bg-coral-wash"}`}>
              {m === "all" ? `Semua (${QUESTIONS.length})` : MODULE_LABEL[m]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:hidden">
        {list.map((x) => (
          <button key={x.id} onClick={() => onEdit(x)} className={`${card} p-4 text-left`}>
            <div className="flex items-center justify-between gap-3"><span className="font-mono text-[12.5px] text-ink-soft">{x.id}</span><span className="rounded-full bg-milk px-2.5 py-0.5 text-[12px] capitalize">{x.tier} · v{x.version}</span></div>
            <p className="mt-2 text-[15px] leading-snug">{x.prompt}</p>
            <p className="mt-1.5 text-[13px] text-ink-soft">{MODULE_LABEL[x.module]}{x.when ? " · bercabang" : ""}</p>
          </button>
        ))}
      </div>
      <Table className="mt-4 hidden md:block" head={["ID", "Modul", "Pertanyaan", "Paket", "Versi", ""]}>
        {list.map((x) => (
          <tr key={x.id} className="border-b border-coral/10 last:border-0 hover:bg-milk/60">
            <td className="px-5 py-4 font-mono text-[13px]">{x.id}</td>
            <td className="px-5 py-4">{MODULE_LABEL[x.module]}</td>
            <td className="max-w-[380px] px-5 py-4">{x.prompt}{x.when && <span className="block text-[12.5px] text-ink-soft">Bercabang sesuai jawaban sebelumnya</span>}</td>
            <td className="px-5 py-4 capitalize">{x.tier}</td>
            <td className="px-5 py-4">v{x.version}</td>
            <td className="px-5 py-4 text-right"><button onClick={() => onEdit(x)} className="font-medium text-coral-deep hover:underline">Edit</button></td>
          </tr>
        ))}
      </Table>
      {list.length === 0 && <p className="mt-6 text-center text-[14.5px] text-ink-soft">Tidak ada pertanyaan yang cocok. Coba kata lain.</p>}
    </>
  );
}

function Approvals({ changes, decide }: { changes: Change[]; decide: (id: string, s: Change["status"]) => void }) {
  const [f, setF] = useState<"all" | Change["status"]>("all");
  const list = changes.filter((c) => f === "all" || c.status === f);
  const count = (s: Change["status"]) => changes.filter((c) => c.status === s).length;
  return (
    <>
      <Head title="Persetujuan & versi" sub="Setiap perubahan klinis direview dan disetujui sebelum berlaku. Versi lama bisa dikembalikan kapan saja." />
      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
        {([["all", `Semua (${changes.length})`], ["review", `Menunggu (${count("review")})`], ["approved", `Disetujui (${count("approved")})`], ["rejected", `Ditolak (${count("rejected")})`], ["rolled_back", `Dikembalikan (${count("rolled_back")})`]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={`h-10 shrink-0 rounded-full px-4 text-[14px] transition ${f === k ? "bg-ink text-white" : "border border-coral/20 bg-white hover:bg-coral-wash"}`}>{l}</button>
        ))}
      </div>
      <div className="mt-4 grid gap-3">
        {list.length === 0 && <p className={`${card} p-6 text-center text-[14.5px] text-ink-soft`}>Tidak ada perubahan di daftar ini.</p>}
        {list.map((c) => (
          <div key={c.id} className={`${card} flex flex-wrap items-center gap-4 p-5`}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-milk font-serif text-[15px] text-ink">v{c.version}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-ink-soft">{c.entity} <span className="font-mono">{c.entityId}</span> · {c.author} · {c.at}</p>
              <p className="mt-1 text-[15.5px]">{c.title}</p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <Badge s={c.status} />
              {c.status === "review" && (
                <>
                  <button onClick={() => decide(c.id, "approved")} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-coral px-4 text-[14px] font-medium text-white hover:bg-coral-deep"><ICheck className="h-4 w-4" /> Setujui</button>
                  <button onClick={() => decide(c.id, "rejected")} className="inline-flex h-10 items-center rounded-full border border-coral/30 bg-white px-4 text-[14px] hover:bg-coral-wash">Tolak</button>
                </>
              )}
              {c.status === "approved" && <button onClick={() => decide(c.id, "rolled_back")} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-coral/30 bg-white px-4 text-[14px] hover:bg-coral-wash"><IUndo className="h-4 w-4" /> Kembalikan versi sebelumnya</button>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Stat({ icon, label, value, sub, tone = "bg-coral-wash text-coral" }: { icon: React.ReactNode; label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className={`${card} flex flex-col items-start gap-3 p-4 sm:flex-row sm:gap-4 sm:p-5`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full sm:h-12 sm:w-12 ${tone}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[13px] leading-snug text-ink-soft sm:text-[13.5px]">{label}</p>
        <p className="mt-0.5 font-serif text-[26px] leading-tight tabular-nums sm:text-[28px]">{value}</p>
        {sub && <p className="text-[12.5px] leading-snug text-ink-soft sm:text-[13px]">{sub}</p>}
      </div>
    </div>
  );
}
function Table({ head, children, className = "", min = "min-w-[720px]" }: { head: string[]; children: React.ReactNode; className?: string; min?: string }) {
  return (
    <div className={`${card} overflow-x-auto ${className}`}>
      <table className={`w-full text-left text-[14.5px] ${min}`}>
        <thead className="border-b border-coral/15 bg-milk/60 text-[13px] text-ink-soft">
          <tr>{head.map((h, i) => <th key={i} className="px-5 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
function Head({ title, sub, action, onAction }: { title: string; sub: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-[30px] leading-tight md:text-[34px]">{title}</h1>
        <p className="mt-1 max-w-[640px] text-[15px] text-ink-soft">{sub}</p>
      </div>
      {action && <button onClick={onAction} className={btn}><IPlus className="h-4 w-4" /> {action}</button>}
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[13.5px] font-medium">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
function Modal({ title, children, onClose, onSave }: { title: string; children: React.ReactNode; onClose: () => void; onSave: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 backdrop-blur-[2px] sm:items-center" onClick={onClose}>
      <div className="sheet-up max-h-[90svh] w-full max-w-[560px] overflow-y-auto rounded-[28px] bg-white p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-[22px]">{title}</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-coral-wash" aria-label="Tutup"><IClose className="h-[18px] w-[18px]" /></button>
        </div>
        <div className="mt-4 space-y-4">{children}</div>
        <p className="mt-4 text-[13px] text-ink-soft">Perubahan diajukan sebagai versi baru dan berlaku setelah disetujui reviewer klinis.</p>
        <div className="mt-5 flex gap-3">
          <button onClick={onSave} className={`${btn} flex-1`}>Ajukan perubahan</button>
          <button onClick={onClose} className={btnSoft}>Batal</button>
        </div>
      </div>
    </div>
  );
}
