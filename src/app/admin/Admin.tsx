"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import { MODULE_LABEL, QUESTIONS, type Question } from "@/lib/bank";
import { INGREDIENTS, RULES, type Ingredient, type Rule } from "@/lib/knowledge";

type Tab = "ringkasan" | "pertanyaan" | "aturan" | "bahan" | "produk" | "persetujuan" | "assessment";
const TABS: [Tab, string][] = [
  ["ringkasan", "Ringkasan"],
  ["pertanyaan", "Pertanyaan"],
  ["aturan", "Aturan klinis"],
  ["bahan", "Bahan aktif"],
  ["produk", "Produk"],
  ["persetujuan", "Persetujuan & versi"],
  ["assessment", "Assessment"],
];

type Change = { id: string; entity: string; entityId: string; title: string; author: string; status: "review" | "approved" | "rejected" | "rolled_back"; version: number; at: string };
const SEED_CHANGES: Change[] = [
  { id: "c1", entity: "Aturan", entityId: "RULE-013", title: "Ubah ambang nyeri pumping menjadi 'sakit sepanjang sesi'", author: "Reviewer klinis", status: "review", version: 2, at: "17 Des 2026 10.12" },
  { id: "c2", entity: "Bahan aktif", entityId: "ING-001", title: "Tambah 2 referensi uji klinis daun kelor", author: "Tim klinis", status: "review", version: 2, at: "17 Des 2026 09.40" },
  { id: "c3", entity: "Pertanyaan", entityId: "dbf_freq", title: "Perjelas kalimat frekuensi menyusu", author: "Tim klinis", status: "approved", version: 1, at: "16 Des 2026 15.02" },
];
const SAMPLE_ASSESS = [
  { id: "A-1042", tier: "Milk Supply Insight", status: "Selesai", method: "Kombinasi", factors: 3, safety: "Aman", at: "17 Des 14.20" },
  { id: "A-1041", tier: "Milk Check", status: "Dihentikan (keamanan)", method: "DBF", factors: 0, safety: "Periksa 24 jam", at: "17 Des 13.05" },
  { id: "A-1040", tier: "Booster Match", status: "Selesai", method: "Pumping", factors: 2, safety: "Aman", at: "17 Des 11.48" },
  { id: "A-1039", tier: "Milk Check", status: "Belum selesai", method: "Pumping", factors: 1, safety: "Aman", at: "17 Des 09.31" },
];
const SAMPLE_PRODUCTS = [
  { id: "P-01", brand: "Contoh Merek A", name: "Kapsul daun kelor", origin: "Indonesia", reg: "BPOM", ingredients: ["Daun kelor"], verified: true },
  { id: "P-02", brand: "Contoh Merek B", name: "Teh pelancar ASI", origin: "Indonesia", reg: "BPOM", ingredients: ["Fenugreek", "Daun kelor"], verified: false },
  { id: "P-03", brand: "Contoh Merek C", name: "Lactation capsules", origin: "Amerika Serikat", reg: "Izin negara asal", ingredients: ["Fenugreek"], verified: false },
];

const STATUS: Record<string, string> = { draft: "bg-cream text-ink-soft", review: "bg-amber-wash text-amber", approved: "bg-sage/60 text-sage-deep", rejected: "bg-alert-wash text-alert", rolled_back: "bg-sky/70 text-sky-deep" };
const STATUS_LABEL: Record<string, string> = { draft: "Draft", review: "Menunggu review", approved: "Disetujui", rejected: "Ditolak", rolled_back: "Dikembalikan" };
const Badge = ({ s }: { s: string }) => <span className={`chip ${STATUS[s] ?? "bg-cream"}`}>{STATUS_LABEL[s] ?? s}</span>;

export function Admin() {
  const [tab, setTab] = useState<Tab>("ringkasan");
  const [changes, setChanges] = useState<Change[]>(SEED_CHANGES);
  const [editQ, setEditQ] = useState<Question | null>(null);
  const [editR, setEditR] = useState<Rule | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1) as Tab;
      if (TABS.some(([t]) => t === h)) setTab(h);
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

  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, "", `#${t}`);
  };
  const propose = (entity: string, entityId: string, title: string) => {
    setChanges((c) => [{ id: crypto.randomUUID(), entity, entityId, title, author: "Anda", status: "review", version: 2, at: "Baru saja" }, ...c]);
    setToast("Perubahan diajukan. Berlaku setelah disetujui reviewer klinis.");
  };
  const decide = (id: string, status: Change["status"]) => {
    setChanges((c) => c.map((x) => (x.id === id ? { ...x, status } : x)));
    setToast(status === "approved" ? "Disetujui dan tercatat di riwayat versi." : status === "rolled_back" ? "Dikembalikan ke versi sebelumnya." : "Perubahan ditolak.");
  };
  const pending = changes.filter((c) => c.status === "review").length;

  return (
    <div className="min-h-[100svh] bg-milk lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-ink/10 bg-white lg:min-h-[100svh] lg:border-b-0 lg:border-r">
        <div className="px-5 py-5">
          <Logo href="/admin" small />
          <p className="mt-1 text-[13px] text-ink-soft">Admin klinis</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {TABS.map(([t, l]) => (
            <button key={t} onClick={() => go(t)} className={`flex items-center justify-between gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-left text-[15px] ${tab === t ? "bg-coral text-white" : "hover:bg-coral-wash"}`}>
              {l}
              {t === "persetujuan" && pending > 0 && <span className={`rounded-full px-2 text-[12px] ${tab === t ? "bg-white text-coral-deep" : "bg-coral text-white"}`}>{pending}</span>}
            </button>
          ))}
        </nav>
        <Link href="/" className="hidden px-7 py-6 text-[14px] text-ink-soft hover:text-ink lg:block">← Lihat aplikasi</Link>
      </aside>

      <main className="min-w-0 px-5 py-6 lg:px-10 lg:py-8">
        <p className="mb-6 rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] text-amber">
          Prototype admin: data di sini contoh dan perubahan belum disimpan permanen. Alur review → persetujuan → versi → rollback sudah bisa dicoba.
        </p>

        {tab === "ringkasan" && (
          <>
            <h1 className="text-[30px]">Ringkasan</h1>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Assessment hari ini", "24", "18 selesai"],
                ["Dihentikan karena keamanan", "3", "diarahkan ke tenaga kesehatan"],
                ["Menunggu persetujuan", String(pending), "perubahan konten klinis"],
                ["Rata-rata kejelasan", "4,6 / 5", "dari 12 masukan"],
              ].map(([l, v, s]) => (
                <div key={l} className="card p-5">
                  <p className="text-[13.5px] text-ink-soft">{l}</p>
                  <p className="mt-1 font-serif text-[30px] leading-tight">{v}</p>
                  <p className="text-[13px] text-ink-soft">{s}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <div className="card p-5">
                <h2 className="text-[20px]">Konten klinis</h2>
                <ul className="mt-3 space-y-2 text-[15px]">
                  <li className="flex justify-between"><span>Pertanyaan</span><span className="tabular-nums">{QUESTIONS.length}</span></li>
                  <li className="flex justify-between"><span>Aturan klinis</span><span className="tabular-nums">{RULES.length}</span></li>
                  <li className="flex justify-between"><span>Bahan aktif</span><span className="tabular-nums">{INGREDIENTS.length}</span></li>
                  <li className="flex justify-between"><span>Produk</span><span className="tabular-nums">{SAMPLE_PRODUCTS.length}</span></li>
                </ul>
              </div>
              <div className="card p-5">
                <h2 className="text-[20px]">Perubahan terbaru</h2>
                <ul className="mt-3 space-y-3">
                  {changes.slice(0, 3).map((c) => (
                    <li key={c.id} className="flex items-start justify-between gap-3 text-[14.5px]">
                      <span>{c.title}<span className="block text-[13px] text-ink-soft">{c.entity} {c.entityId} · {c.author}</span></span>
                      <Badge s={c.status} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}

        {tab === "pertanyaan" && (
          <>
            <Head title="Pertanyaan" sub="Ubah kalimat, pilihan jawaban, percabangan, dan paket minimal tanpa deploy kode." action="Tambah pertanyaan" onAction={() => setToast("Form pertanyaan baru (prototype).")} />
            <div className="card mt-6 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[14.5px]">
                <thead className="border-b border-ink/10 text-[13px] text-ink-soft">
                  <tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Modul</th><th className="px-4 py-3">Pertanyaan</th><th className="px-4 py-3">Paket</th><th className="px-4 py-3">Versi</th><th className="px-4 py-3" /></tr>
                </thead>
                <tbody>
                  {QUESTIONS.map((q) => (
                    <tr key={q.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3 font-mono text-[13px]">{q.id}</td>
                      <td className="px-4 py-3">{MODULE_LABEL[q.module]}</td>
                      <td className="max-w-[360px] px-4 py-3">{q.prompt}{q.when && <span className="block text-[12.5px] text-ink-soft">Bercabang sesuai cara menyusui</span>}</td>
                      <td className="px-4 py-3 capitalize">{q.tier}</td>
                      <td className="px-4 py-3">v{q.version}</td>
                      <td className="px-4 py-3 text-right"><button onClick={() => setEditQ(q)} className="text-coral-deep hover:underline">Edit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "aturan" && (
          <>
            <Head title="Aturan klinis" sub="Aturan deterministik untuk safety, faktor, kontraindikasi, dan rujukan. AI tidak dapat mengubah hasil aturan." action="Tambah aturan" onAction={() => setToast("Form aturan baru (prototype).")} />
            <div className="mt-6 grid gap-3">
              {[...RULES].sort((a, b) => b.priority - a.priority).map((r) => (
                <div key={r.id} className="card flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-ink-soft"><span className="font-mono">{r.id}</span> · prioritas {r.priority} · jika <span className="font-mono">{r.when}</span> → {r.action}</p>
                    <p className="mt-1 text-[16px] font-medium">{r.title}</p>
                    <p className="text-[14px] text-ink-soft">{r.detail}</p>
                    <p className="mt-1 text-[12.5px] text-ink-soft">Sumber: {r.source} · v{r.version}</p>
                  </div>
                  <div className="flex items-center gap-3"><Badge s={r.status} /><button onClick={() => setEditR(r)} className="text-[14.5px] text-coral-deep hover:underline">Edit</button></div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "bahan" && (
          <>
            <Head title="Bahan aktif" sub="Profil, tingkat bukti, efek samping, kontraindikasi, interaksi, dan referensi. Dosis yang diteliti hanya untuk internal." action="Tambah bahan" onAction={() => setToast("Form bahan aktif baru (prototype).")} />
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {INGREDIENTS.map((g: Ingredient) => (
                <div key={g.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div><p className="font-mono text-[12.5px] text-ink-soft">{g.id}</p><h2 className="text-[21px]">{g.name}</h2></div>
                    <Badge s={g.status} />
                  </div>
                  <p className="mt-2 text-[14px] text-ink-soft">Bukti: {g.evidence}</p>
                  <p className="mt-2 text-[14.5px]">{g.summary}</p>
                  <p className="mt-3 text-[13.5px]"><span className="font-medium">Kontraindikasi:</span> {g.contraindications.length ? g.contraindications.map((c) => c.reason).join("; ") : "belum ada yang tercatat"}</p>
                  <p className="mt-1 text-[13.5px]"><span className="font-medium">Dosis yang diteliti (internal):</span> <span className="text-ink-soft">diisi tim klinis</span></p>
                  <button onClick={() => propose("Bahan aktif", g.id, `Perbarui profil ${g.name}`)} className="btn-ghost mt-4 min-h-[40px] px-4 text-[14.5px]">Ajukan perubahan</button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "produk" && (
          <>
            <Head title="Produk" sub="Produk merek Indonesia dan luar negeri dicocokkan berdasarkan bahan aktif. Komposisi dan status registrasi diverifikasi tim forMama." action="Tambah produk" onAction={() => setToast("Form produk baru (prototype).")} />
            <div className="card mt-6 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-[14.5px]">
                <thead className="border-b border-ink/10 text-[13px] text-ink-soft"><tr><th className="px-4 py-3">Produk</th><th className="px-4 py-3">Asal</th><th className="px-4 py-3">Registrasi</th><th className="px-4 py-3">Bahan aktif</th><th className="px-4 py-3">Verifikasi</th></tr></thead>
                <tbody>
                  {SAMPLE_PRODUCTS.map((p) => (
                    <tr key={p.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3"><span className="font-medium">{p.brand}</span><span className="block text-ink-soft">{p.name}</span></td>
                      <td className="px-4 py-3">{p.origin}</td>
                      <td className="px-4 py-3">{p.reg}</td>
                      <td className="px-4 py-3">{p.ingredients.join(", ")}</td>
                      <td className="px-4 py-3">{p.verified ? <Badge s="approved" /> : <Badge s="review" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[13.5px] text-ink-soft">Fitur product matching lengkap dikerjakan bersama demo end-to-end.</p>
          </>
        )}

        {tab === "persetujuan" && (
          <>
            <Head title="Persetujuan & versi" sub="Setiap perubahan klinis direview dan disetujui sebelum berlaku. Versi lama bisa dikembalikan kapan saja." />
            <div className="mt-6 grid gap-3">
              {changes.map((c) => (
                <div key={c.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-ink-soft">{c.entity} <span className="font-mono">{c.entityId}</span> · v{c.version} · {c.author} · {c.at}</p>
                    <p className="mt-1 text-[15.5px]">{c.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge s={c.status} />
                    {c.status === "review" && (
                      <>
                        <button onClick={() => decide(c.id, "approved")} className="btn-primary min-h-[38px] px-4 text-[14px]">Setujui</button>
                        <button onClick={() => decide(c.id, "rejected")} className="btn-ghost min-h-[38px] px-4 text-[14px]">Tolak</button>
                      </>
                    )}
                    {c.status === "approved" && <button onClick={() => decide(c.id, "rolled_back")} className="btn-ghost min-h-[38px] px-4 text-[14px]">Kembalikan ke versi sebelumnya</button>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "assessment" && (
          <>
            <Head title="Assessment" sub="Riwayat assessment pengguna. Identitas disamarkan; tim hanya melihat yang diperlukan." />
            <div className="card mt-6 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-[14.5px]">
                <thead className="border-b border-ink/10 text-[13px] text-ink-soft"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Paket</th><th className="px-4 py-3">Cara menyusui</th><th className="px-4 py-3">Keamanan</th><th className="px-4 py-3">Faktor</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Waktu</th></tr></thead>
                <tbody>
                  {SAMPLE_ASSESS.map((a) => (
                    <tr key={a.id} className="border-b border-ink/5 last:border-0">
                      <td className="px-4 py-3 font-mono text-[13px]">{a.id}</td>
                      <td className="px-4 py-3">{a.tier}</td>
                      <td className="px-4 py-3">{a.method}</td>
                      <td className="px-4 py-3"><span className={a.safety === "Aman" ? "text-sage-deep" : "text-amber"}>{a.safety}</span></td>
                      <td className="px-4 py-3 tabular-nums">{a.factors}</td>
                      <td className="px-4 py-3">{a.status}</td>
                      <td className="px-4 py-3 text-ink-soft">{a.at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {editQ && (
        <Modal title={`Edit pertanyaan ${editQ.id}`} onClose={() => setEditQ(null)} onSave={() => { propose("Pertanyaan", editQ.id, "Ubah kalimat/pilihan jawaban"); setEditQ(null); }}>
          <Field label="Pertanyaan"><textarea defaultValue={editQ.prompt} rows={2} className="inp" /></Field>
          <Field label="Pilihan jawaban & flag klinis">
            <div className="space-y-2">
              {editQ.options.map((o) => (
                <div key={o.v} className="flex gap-2">
                  <input defaultValue={o.label} className="inp flex-1" />
                  <input defaultValue={o.flag ?? ""} placeholder="flag" className="inp w-[120px] font-mono text-[13px]" />
                </div>
              ))}
            </div>
          </Field>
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
      {toast && <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[14.5px] text-white shadow-lg">{toast}</div>}
      <style>{`.inp{width:100%;border:1px solid rgba(58,51,64,.15);border-radius:14px;padding:10px 12px;font-size:15px;background:#fff}.inp:focus{outline:none;border-color:#E97161;box-shadow:0 0 0 4px #FCEDEA}`}</style>
    </div>
  );
}

function Head({ title, sub, action, onAction }: { title: string; sub: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[30px]">{title}</h1>
        <p className="mt-1 max-w-[640px] text-[15px] text-ink-soft">{sub}</p>
      </div>
      {action && <button onClick={onAction} className="btn-primary min-h-[42px] px-5 text-[15px]">{action}</button>}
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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={onClose}>
      <div className="max-h-[90svh] w-full max-w-[560px] overflow-y-auto rounded-[24px] bg-white p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <h2 className="text-[22px]">{title}</h2>
        <div className="mt-4 space-y-4">{children}</div>
        <p className="mt-4 text-[13px] text-ink-soft">Perubahan diajukan sebagai versi baru dan berlaku setelah disetujui reviewer klinis.</p>
        <div className="mt-5 flex gap-3">
          <button onClick={onSave} className="btn-primary flex-1">Ajukan perubahan</button>
          <button onClick={onClose} className="btn-ghost">Batal</button>
        </div>
      </div>
    </div>
  );
}
