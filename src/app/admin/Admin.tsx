"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { moduleLabel } from "@/lib/bank";
import { applyContent, DEFAULT_CONTENT, fetchLiveContent, snapshot, type Content, type QuestionData, type Referral } from "@/lib/content";
import type { Ingredient, Rule } from "@/lib/knowledge";
import type { Product } from "@/lib/products";
import { actionText, ImportPanel, IngredientEditor, INP_CSS, Login, ProductEditor, QuestionEditor, ReferralEditor, RuleEditor, tierText, VersionsPanel } from "./editors";
import {
  IAlert, IBell, IBox, ICheck, IChevron, IClipboard, IClose, IEye, IHeartMsg, IHistory, IHome, ILeaf, IMenu,
  IOut, IPlus, IQuestion, ISearch, IShield, IStamp, IStar, IUndo, IUsers, IArrowUp, IArrowDown, IUpload, IPhone,
} from "./icons";

type Tab = "dashboard" | "pertanyaan" | "aturan" | "bahan" | "produk" | "rujukan" | "impor" | "versi" | "assessment" | "masukan" | "tim";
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
      ["rujukan", "Kontak rujukan", IPhone],
    ],
  },
  { group: "Data", items: [["impor", "Impor template", IUpload], ["versi", "Riwayat versi", IHistory]] },
  { group: "Pengguna", items: [["assessment", "Assessment", IClipboard], ["masukan", "Masukan", IHeartMsg], ["tim", "Tim & akses", IUsers]] },
];
const ALL = NAV.flatMap((g) => g.items);
const titleOf = (t: Tab) => ALL.find(([k]) => k === t)?.[1] ?? "";

const ASSESS = [
  { id: "A-1042", tier: "Milk Supply Insight", status: "Selesai", method: "Kombinasi", factors: 3, safety: "Aman", at: "17 Des 14.20" },
  { id: "A-1041", tier: "Milk Check", status: "Dihentikan", method: "DBF", factors: 0, safety: "Periksa 24 jam", at: "17 Des 13.05" },
  { id: "A-1040", tier: "Booster Match", status: "Selesai", method: "Pumping", factors: 2, safety: "Aman", at: "17 Des 11.48" },
  { id: "A-1039", tier: "Milk Check", status: "Belum selesai", method: "Pumping", factors: 1, safety: "Aman", at: "17 Des 09.31" },
  { id: "A-1038", tier: "Booster Match", status: "Selesai", method: "DBF", factors: 2, safety: "Aman", at: "17 Des 08.14" },
  { id: "A-1037", tier: "Milk Check", status: "Dihentikan", method: "Kombinasi", factors: 0, safety: "Segera ke IGD", at: "16 Des 22.40" },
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

const btn = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-coral px-5 text-[15px] font-medium text-white transition hover:bg-coral-deep disabled:opacity-50";
const btnSoft = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-coral/40 bg-white px-5 text-[15px] font-medium text-coral-deep transition hover:border-coral hover:bg-coral-wash";
const card = "rounded-[24px] border border-coral/15 bg-white";

type Edit =
  | { kind: "q"; item: QuestionData; isNew?: boolean }
  | { kind: "r"; item: Rule | null }
  | { kind: "g"; item: Ingredient | null }
  | { kind: "p"; item: Product | null }
  | { kind: "k"; item: Referral | null };

/** gerbang masuk admin */
export function Admin() {
  const [st, setSt] = useState<{ ok: boolean; configured: boolean } | null>(null);
  const check = useCallback(() => {
    fetch("/api/admin/me", { cache: "no-store" }).then((r) => r.json()).then(setSt).catch(() => setSt({ ok: false, configured: false }));
  }, []);
  useEffect(check, [check]);
  if (!st) return <div className="grid min-h-[100svh] place-items-center bg-milk text-[15px] text-ink-soft">Memuat…</div>;
  if (!st.ok) return <Login configured={st.configured} onDone={check} />;
  return <AdminApp onLogout={() => setSt({ ...st, ok: false })} />;
}

function AdminApp({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState("");
  const [draft, setDraft] = useState<Content | null>(null);
  const [base, setBase] = useState("");
  const [live, setLive] = useState(0);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLiveContent()
      .then((c) => {
        const d = c?.data ?? snapshot();
        setDraft(d);
        setBase(JSON.stringify(d));
        setLive(c?.version ?? 0);
      })
      .catch(() => {
        const d = snapshot();
        setDraft(d);
        setBase(JSON.stringify(d));
      });
  }, []);
  const dirty = !!draft && JSON.stringify(draft) !== base;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const upd = (fn: (c: Content) => Content) => setDraft((d) => (d ? fn(JSON.parse(JSON.stringify(d))) : d));
  const upsert = <T extends { id: string }>(arr: T[], item: T) => (arr.some((x) => x.id === item.id) ? arr.map((x) => (x.id === item.id ? item : x)) : [...arr, item]);
  const remove = <T extends { id: string }>(arr: T[], id: string) => arr.filter((x) => x.id !== id);

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const r = await fetch("/api/admin/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: draft, note }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) return onLogout();
      if (!r.ok) throw new Error(j.error);
      setBase(JSON.stringify(draft));
      setLive(j.version);
      setNote("");
      applyContent(draft);
      setToast(`Tersimpan sebagai versi ${j.version}. Langsung berlaku di aplikasi.`);
    } catch (e) {
      setToast((e as Error).message || "Gagal menyimpan. Coba lagi.");
    } finally {
      setSaving(false);
    }
  };
  const discard = () => {
    if (!confirm("Batalkan semua perubahan yang belum disimpan?")) return;
    setDraft(JSON.parse(base));
  };
  const logout = async () => {
    if (dirty && !confirm("Ada perubahan yang belum disimpan. Tetap keluar?")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    onLogout();
  };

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
  if (!draft) return <div className="grid min-h-[100svh] place-items-center bg-milk text-[15px] text-ink-soft">Memuat konten…</div>;
  const C = draft;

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
                  {t === "versi" && dirty && <span className={`h-2.5 w-2.5 rounded-full ${on ? "bg-white" : "bg-coral"}`} aria-label="Ada perubahan belum disimpan" />}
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
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-[15px] hover:bg-coral-wash"><IOut className="h-5 w-5 text-coral" /> Keluar</button>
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
              <input placeholder="Cari pertanyaan…" onFocus={() => go("pertanyaan")} className="w-full bg-transparent text-[14.5px] text-ink outline-none placeholder:text-ink-soft/70" />
            </label>
            <span className={`hidden shrink-0 rounded-full px-3 py-1.5 text-[13px] sm:inline-flex ${dirty ? "bg-amber-wash text-amber" : "bg-white text-ink-soft"}`}>{dirty ? "Belum disimpan" : live ? `Versi ${live}` : "Konten bawaan"}</span>
          </div>
        </header>

        <main className={`px-4 py-6 md:px-8 lg:px-10 lg:py-8 ${dirty ? "pb-44 md:pb-28" : ""}`}>
          {tab === "dashboard" && <Dashboard c={C} live={live} dirty={dirty} go={go} />}

          {tab === "pertanyaan" && (
            <Questions
              c={C}
              onEdit={(q) => setEdit({ kind: "q", item: q })}
              onAdd={() => setEdit({ kind: "q", isNew: true, item: { id: `q${Date.now().toString(36)}`, module: "Pertanyaan", prompt: "", type: "single", tier: "free", version: 0, options: [{ v: "", label: "" }, { v: "", label: "" }], cond: null } })}
              onMove={(id, dir) => upd((c) => { const i = c.questions.findIndex((x) => x.id === id); const j = i + dir; if (j < 0 || j >= c.questions.length) return c; [c.questions[i], c.questions[j]] = [c.questions[j], c.questions[i]]; return c; })}
            />
          )}

          {tab === "aturan" && (
            <>
              <Head title="Aturan klinis" sub="Aturan tetap untuk tanda bahaya, faktor, kontraindikasi, dan rujukan. Setiap aturan dipicu oleh flag dari jawaban." action="Tambah aturan" onAction={() => setEdit({ kind: "r", item: null })} />
              <div className="mt-6 grid gap-3">
                {[...C.rules].sort((a, b) => b.priority - a.priority).map((r) => (
                  <div key={r.id} className={`${card} flex flex-wrap items-start gap-4 p-5`}>
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${r.action === "urgent" || r.action === "soon" ? "bg-alert-wash text-alert" : r.action === "exclude" ? "bg-amber-wash text-amber" : "bg-sky text-sky-deep"}`}>
                      {r.action === "urgent" || r.action === "soon" ? <IAlert /> : <IShield />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] text-ink-soft"><span className="font-mono">{r.id}</span> · {actionText(r.action)} · prioritas {r.priority} · flag <span className="font-mono">{r.when}</span></p>
                      <p className="mt-1 text-[16px] font-medium">{r.title}</p>
                      <p className="mt-0.5 text-[14px] text-ink-soft">{r.detail}</p>
                      {r.source && <p className="mt-1.5 text-[12.5px] text-ink-soft">Sumber: {r.source} · v{r.version}</p>}
                    </div>
                    <div className="flex items-center gap-3"><Badge s={r.status} /><button onClick={() => setEdit({ kind: "r", item: r })} className="text-[14.5px] font-medium text-coral-deep hover:underline">Edit</button></div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "bahan" && (
            <>
              <Head title="Bahan aktif" sub="Profil, tingkat bukti, efek samping, kontraindikasi, interaksi, dan referensi." action="Tambah bahan" onAction={() => setEdit({ kind: "g", item: null })} />
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {C.ingredients.map((g) => (
                  <div key={g.id} className={`${card} flex flex-col p-5`}>
                    <div className="flex items-start gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sage/70 text-sage-deep"><ILeaf /></span>
                      <div className="min-w-0 flex-1"><p className="font-mono text-[12.5px] text-ink-soft">{g.id}</p><h2 className="font-serif text-[21px] leading-tight">{g.name}</h2></div>
                      <Badge s={g.status} />
                    </div>
                    <p className="mt-3 text-[14px] text-ink-soft">Bukti: {g.evidence}</p>
                    {g.summary && <p className="mt-2 text-[14.5px] leading-relaxed">{g.summary}</p>}
                    <p className="mt-3 text-[13.5px]"><span className="font-medium">Dikecualikan bila:</span> {g.contraindications.length ? g.contraindications.map((c) => c.reason || c.flag).join("; ") : <span className="text-amber">belum dihubungkan</span>}</p>
                    <button onClick={() => setEdit({ kind: "g", item: g })} className={`${btnSoft} mt-4 self-start`}>Edit</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === "produk" && (
            <>
              <Head title="Produk" sub="Produk dicocokkan berdasarkan komposisi bahan aktif. Produk hanya direkomendasikan bila semua bahannya sudah dinilai dan tidak ada yang dikecualikan untuk kondisi Mama." action="Tambah produk" onAction={() => setEdit({ kind: "p", item: null })} />
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                {C.products.map((p) => (
                  <button key={p.id} onClick={() => setEdit({ kind: "p", item: p })} className={`${card} p-5 text-left transition hover:border-coral/40`}>
                    <div className="flex items-start justify-between gap-3"><div><p className="text-[13px] text-ink-soft">{p.brand}</p><p className="text-[16px] font-medium">{p.name}</p></div>{p.verified ? <Badge s="approved" /> : <Badge s="review" />}</div>
                    <p className="mt-3 text-[13.5px] text-ink-soft">{[p.form, p.reg, p.origin].filter(Boolean).join(" · ")}</p>
                    <p className="mt-1 text-[13.5px]">{p.composition.map((x) => `${C.ingredients.find((g) => g.id === x.ing)?.name ?? x.ing} ${x.amount}`.trim()).join(", ") || "Komposisi belum diisi"}</p>
                    {p.unreviewed?.length ? <p className="mt-1 text-[13px] text-amber">Belum dinilai: {p.unreviewed.join(", ")}</p> : null}
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === "rujukan" && (
            <>
              <Head title="Kontak rujukan" sub="Ditampilkan di halaman hasil, bagian tindak lanjut." action="Tambah kontak" onAction={() => setEdit({ kind: "k", item: null })} />
              {C.referrals.length === 0 ? (
                <p className={`${card} mt-6 p-6 text-center text-[14.5px] text-ink-soft`}>Belum ada kontak. Tambahkan konselor atau layanan yang biasa dirujuk.</p>
              ) : (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {C.referrals.map((k) => (
                    <button key={k.id} onClick={() => setEdit({ kind: "k", item: k })} className={`${card} p-5 text-left transition hover:border-coral/40`}>
                      <p className="text-[16px] font-medium">{k.name}</p>
                      <p className="text-[13.5px] text-ink-soft">{[k.kind, k.hours].filter(Boolean).join(" · ")}</p>
                      <p className="mt-2 text-[14px]">{k.phone || k.link}</p>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "impor" && (
            <>
              <Head title="Impor template" sub="Masukkan data dari spreadsheet template forMama sekaligus, tanpa mengetik ulang." />
              <ImportPanel
                content={C}
                onApply={(part, summary) => {
                  upd((c) => ({ ...c, ...part }));
                  setNote(`Impor template: ${summary}`);
                  setToast("Data masuk ke draft. Cek dulu, lalu simpan.");
                }}
              />
            </>
          )}

          {tab === "versi" && (
            <>
              <Head title="Riwayat versi" sub="Setiap penyimpanan tercatat sebagai versi baru. Versi lama bisa dikembalikan kapan saja." />
              <VersionsPanel
                live={live}
                onLoad={(c, v) => { setDraft({ ...snapshot(), ...c }); setNote(`Kembalikan ke versi ${v}`); setToast(`Isi versi ${v} dimuat ke draft. Simpan untuk menerapkan.`); }}
                onDefault={() => { setDraft(JSON.parse(JSON.stringify(DEFAULT_CONTENT))); setNote("Kembalikan ke konten bawaan"); setToast("Konten bawaan dimuat ke draft. Simpan untuk menerapkan."); }}
              />
            </>
          )}

          {tab === "assessment" && (
            <>
              <Head title="Assessment" sub="Riwayat assessment pengguna. Identitas disamarkan; tim hanya melihat yang diperlukan." />
              <DemoNote />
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
              <DemoNote />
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
              <Head title="Tim & akses" sub="Setiap anggota hanya bisa melakukan yang sesuai perannya." />
              <DemoNote />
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

        </main>
      </div>

      {edit?.kind === "q" && (
        <QuestionEditor q={edit.item} content={C} onClose={() => setEdit(null)}
          onSave={(q) => { upd((c) => ({ ...c, questions: upsert(c.questions, q) })); setEdit(null); }}
          onDelete={edit.isNew || edit.item.module === "safety" ? undefined : () => { if (confirm("Hapus pertanyaan ini?")) { upd((c) => ({ ...c, questions: remove(c.questions, edit.item.id) })); setEdit(null); } }} />
      )}
      {edit?.kind === "r" && (
        <RuleEditor r={edit.item} content={C} onClose={() => setEdit(null)}
          onSave={(r) => { upd((c) => ({ ...c, rules: upsert(c.rules, r) })); setEdit(null); }}
          onDelete={edit.item ? () => { if (confirm("Hapus aturan ini?")) { upd((c) => ({ ...c, rules: remove(c.rules, edit.item!.id) })); setEdit(null); } } : undefined} />
      )}
      {edit?.kind === "g" && (
        <IngredientEditor g={edit.item} content={C} onClose={() => setEdit(null)}
          onSave={(g) => { upd((c) => ({ ...c, ingredients: upsert(c.ingredients, g) })); setEdit(null); }}
          onDelete={edit.item ? () => { if (confirm("Hapus bahan ini? Produk yang memakainya tidak akan direkomendasikan.")) { upd((c) => ({ ...c, ingredients: remove(c.ingredients, edit.item!.id) })); setEdit(null); } } : undefined} />
      )}
      {edit?.kind === "p" && (
        <ProductEditor p={edit.item} content={C} onClose={() => setEdit(null)}
          onSave={(p) => { upd((c) => ({ ...c, products: upsert(c.products, p) })); setEdit(null); }}
          onDelete={edit.item ? () => { if (confirm("Hapus produk ini?")) { upd((c) => ({ ...c, products: remove(c.products, edit.item!.id) })); setEdit(null); } } : undefined} />
      )}
      {edit?.kind === "k" && (
        <ReferralEditor r={edit.item} content={C} onClose={() => setEdit(null)}
          onSave={(k) => { upd((c) => ({ ...c, referrals: upsert(c.referrals, k) })); setEdit(null); }}
          onDelete={edit.item ? () => { upd((c) => ({ ...c, referrals: remove(c.referrals, edit.item!.id) })); setEdit(null); } : undefined} />
      )}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-coral/20 bg-white/95 backdrop-blur lg:left-[272px]">
          <div className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center md:px-8 lg:px-10">
            <p className="flex items-center gap-2 text-[14px] font-medium text-amber md:shrink-0"><span className="h-2.5 w-2.5 rounded-full bg-amber" /> Ada perubahan yang belum disimpan</p>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Catatan perubahan (opsional)" className="inp md:flex-1" />
            <div className="flex gap-2">
              <button onClick={discard} className={btnSoft}>Batalkan</button>
              <button onClick={save} disabled={saving} className={`${btn} flex-1 md:flex-none`}>{saving ? "Menyimpan…" : "Simpan & terapkan"}</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div className="pop rounded-full bg-ink px-5 py-3 text-center text-[14.5px] text-white shadow-lg">{toast}</div>
        </div>
      )}
      <style>{INP_CSS}</style>
    </div>
  );
}

function Dashboard({ c, live, dirty, go }: { c: Content; live: number; dirty: boolean; go: (t: Tab) => void }) {
  const max = Math.max(...WEEK.map(([, a, b]) => a + b));
  const total = WEEK.reduce((n, [, a, b]) => n + a + b, 0);
  const unlinked = c.ingredients.filter((g) => !g.contraindications.length && g.contraText).length;
  const noComp = c.products.filter((p) => !p.composition.length).length;
  const todo = [
    unlinked > 0 && { t: `${unlinked} bahan aktif belum dihubungkan ke kontraindikasi`, go: "bahan" as Tab },
    noComp > 0 && { t: `${noComp} produk belum ada komposisinya`, go: "produk" as Tab },
    c.referrals.length === 0 && { t: "Kontak rujukan belum diisi", go: "rujukan" as Tab },
    dirty && { t: "Ada perubahan yang belum disimpan", go: "versi" as Tab },
  ].filter(Boolean) as { t: string; go: Tab }[];
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[30px] leading-tight md:text-[34px]">Halo, tim forMama</h1>
          <p className="mt-1 text-[15px] text-ink-soft">{live ? `Aplikasi memakai konten versi ${live}.` : "Aplikasi masih memakai konten contoh bawaan."}</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button onClick={() => go("impor")} className={btnSoft}><IUpload className="h-4 w-4" /> Impor<span className="hidden sm:inline">&nbsp;template</span></button>
          <button onClick={() => go("pertanyaan")} className={btn}><IQuestion className="h-4 w-4" /> Pertanyaan</button>
        </div>
      </div>

      <section className={`${card} mt-6 p-5 md:p-6`}>
        <h2 className="font-serif text-[22px]">Konten klinis</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          {([
            ["pertanyaan", "Pertanyaan", c.questions.length, IQuestion],
            ["aturan", "Aturan klinis", c.rules.length, IShield],
            ["bahan", "Bahan aktif", c.ingredients.length, ILeaf],
            ["produk", "Produk", c.products.length, IBox],
            ["rujukan", "Kontak rujukan", c.referrals.length, IPhone],
          ] as [Tab, string, number, Icon][]).map(([t, l, n, Ic]) => (
            <button key={t} onClick={() => go(t)} className="group flex items-center gap-3 rounded-2xl bg-milk p-4 text-left transition hover:bg-coral-wash">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-coral"><Ic /></span>
              <span className="min-w-0 flex-1"><b className="block font-serif text-[24px] font-normal leading-none tabular-nums">{n}</b><span className="mt-1 block text-[13.5px] text-ink-soft">{l}</span></span>
            </button>
          ))}
        </div>
        {todo.length > 0 && (
          <ul className="mt-4 space-y-2">
            {todo.map((x) => (
              <li key={x.t}><button onClick={() => go(x.go)} className="flex w-full items-center gap-3 rounded-2xl bg-amber-wash px-4 py-3 text-left text-[14.5px] text-[#6B4510]"><IAlert className="h-4 w-4 shrink-0" /> <span className="flex-1">{x.t}</span><IChevron className="h-4 w-4" /></button></li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat icon={<IClipboard />} label="Assessment hari ini" value="24" sub="contoh data" />
        <Stat icon={<IAlert />} label="Dihentikan karena keamanan" value="3" sub="contoh data" tone="bg-alert-wash text-alert" />
        <Stat icon={<IStamp />} label="Versi konten" value={live ? `v${live}` : "Bawaan"} sub={dirty ? "ada perubahan belum disimpan" : "tersimpan"} tone="bg-amber-wash text-amber" />
        <Stat icon={<IStar />} label="Kejelasan hasil" value="4,6 / 5" sub="contoh data" tone="bg-sky text-sky-deep" />
      </div>

      <section className={`${card} mt-4 p-5 md:p-6`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[22px]">Assessment 7 hari terakhir</h2>
          <p className="text-[14px] text-ink-soft"><b className="font-medium text-ink tabular-nums">{total}</b> assessment · contoh data</p>
        </div>
        <div className="mt-6 flex h-[200px] items-end gap-3 md:gap-5">
          {WEEK.map(([d, ok, stop]) => (
            <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[12.5px] tabular-nums text-ink-soft">{ok + stop}</span>
              <div className="flex w-full max-w-[44px] flex-col overflow-hidden rounded-xl" style={{ height: `${((ok + stop) / max) * 100}%` }}>
                <span className="block bg-alert/70" style={{ flex: stop }} />
                <span className="block bg-coral" style={{ flex: ok }} />
              </div>
              <span className="text-[13px] text-ink-soft">{d}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Questions({ c: C, onEdit, onAdd, onMove }: { c: Content; onEdit: (q: QuestionData) => void; onAdd: () => void; onMove: (id: string, dir: -1 | 1) => void }) {
  const [mod, setMod] = useState<string>("all");
  const [q, setQ] = useState("");
  const mods = useMemo(() => Array.from(new Set(C.questions.map((x) => x.module))), [C]);
  const list = C.questions.filter((x) => (mod === "all" || x.module === mod) && (!q || (x.prompt + x.id).toLowerCase().includes(q.toLowerCase())));
  const canMove = mod === "all" && !q;
  const branch = (x: QuestionData) => {
    if (!x.cond) return "";
    const parts = (Array.isArray(x.cond) ? x.cond : [x.cond]).map((c) => {
      const q = C.questions.find((y) => y.id === c.q);
      return q ? `"${q.prompt.slice(0, 32)}${q.prompt.length > 32 ? "…" : ""}" = ${c.in.map((v) => q.options.find((o) => o.v === v)?.label ?? v).join(" / ")}` : "bercabang";
    });
    return `Muncul jika ${parts.join(" dan ")}`;
  };
  return (
    <>
      <Head title="Pertanyaan" sub="Ubah kalimat, pilihan jawaban, percabangan, paket, dan flag klinis. Urutan di sini sama dengan urutan di kuesioner." action="Tambah pertanyaan" onAction={onAdd} />
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex h-11 items-center gap-2 rounded-full border border-coral/20 bg-white px-4 text-ink-soft focus-within:border-coral md:w-[280px]">
          <ISearch className="h-[18px] w-[18px]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari pertanyaan" className="w-full bg-transparent text-[14.5px] text-ink outline-none" />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:px-0">
          {["all", ...mods].map((m) => (
            <button key={m} onClick={() => setMod(m)} className={`h-10 shrink-0 rounded-full px-4 text-[14px] transition ${mod === m ? "bg-ink text-white" : "border border-coral/20 bg-white hover:bg-coral-wash"}`}>
              {m === "all" ? `Semua (${C.questions.length})` : moduleLabel(m)}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-2.5">
        {list.map((x, i) => (
          <div key={x.id} className={`${card} flex items-stretch gap-2 p-2 pr-3`}>
            {canMove && (
              <div className="flex flex-col justify-center">
                <button disabled={i === 0} onClick={() => onMove(x.id, -1)} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-milk disabled:opacity-25" aria-label="Naikkan"><IArrowUp className="h-4 w-4" /></button>
                <button disabled={i === list.length - 1} onClick={() => onMove(x.id, 1)} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-milk disabled:opacity-25" aria-label="Turunkan"><IArrowDown className="h-4 w-4" /></button>
              </div>
            )}
            <button onClick={() => onEdit(x)} className="min-w-0 flex-1 rounded-2xl px-3 py-2.5 text-left hover:bg-milk/70">
              <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-soft">
                <span className="rounded-full bg-milk px-2.5 py-0.5">{moduleLabel(x.module)}</span>
                <span>{tierText(x.tier)}</span>
                <span>· {x.type === "text" ? "Isian teks" : `${x.options.length} pilihan`}</span>
              </div>
              <p className="mt-1.5 text-[15.5px] leading-snug">{x.prompt}</p>
              {x.cond && <p className="mt-1 text-[12.5px] text-sky-deep">{branch(x)}</p>}
            </button>
            <span className="hidden items-center text-[14px] font-medium text-coral-deep sm:flex">Edit</span>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="mt-6 text-center text-[14.5px] text-ink-soft">Tidak ada pertanyaan yang cocok. Coba kata lain.</p>}
    </>
  );
}

function DemoNote() {
  return <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-wash px-3.5 py-1.5 text-[13px] text-amber"><IAlert className="h-4 w-4" /> Contoh data. Terisi otomatis setelah aplikasi dipakai pengguna.</p>;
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
