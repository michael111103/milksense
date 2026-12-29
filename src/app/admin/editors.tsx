"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { moduleLabel, type Opt } from "@/lib/bank";
import type { Content, QuestionData, Referral } from "@/lib/content";
import { importTemplate, type ImportResult, type Sheets } from "@/lib/importer";
import type { Ingredient, Rule, RuleAction } from "@/lib/knowledge";
import type { Product } from "@/lib/products";
import { IAlert, ICheck, IChevron, IClose, IPlus, IUndo } from "./icons";

export const btn = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-coral px-5 text-[15px] font-medium text-white transition hover:bg-coral-deep disabled:opacity-50";
export const btnSoft = "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-coral/40 bg-white px-5 text-[15px] font-medium text-coral-deep transition hover:border-coral hover:bg-coral-wash disabled:opacity-50";
export const card = "rounded-[24px] border border-coral/15 bg-white";

const TIERS: [QuestionData["tier"], string][] = [["free", "Semua paket"], ["basic", "Booster Match ke atas"], ["advanced", "Milk Supply Insight"]];
export const tierText = (t: string) => TIERS.find(([k]) => k === t)?.[1] ?? t;
const ACTIONS: [RuleAction, string][] = [["factor", "Faktor penyebab"], ["exclude", "Kontraindikasi"], ["urgent", "Tanda bahaya: segera ke IGD"], ["soon", "Tanda bahaya: periksa 24 jam"], ["need_info", "Informasi belum cukup"]];
export const actionText = (a: string) => ACTIONS.find(([k]) => k === a)?.[1] ?? a;
const STATUSES: [string, string][] = [["draft", "Draft"], ["review", "Menunggu review"], ["approved", "Disetujui"]];
const EVIDENCE = ["Kuat", "Sedang", "Terbatas", "Belum ada bukti"];

/* ---------------- dasar ---------------- */

/** dropdown kustom yang membuka ke bawah */
export function Pick<T extends string>({ value, options, onChange, placeholder = "Pilih" }: { value: T | ""; options: [T, string][]; onChange: (v: T) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const label = options.find(([k]) => k === value)?.[1];
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inp flex items-center justify-between gap-2 text-left">
        <span className={label ? "" : "text-ink-soft"}>{label ?? placeholder}</span>
        <IChevron className={`h-4 w-4 shrink-0 text-coral transition-transform duration-200 ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      <ul role="listbox" className={`absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[260px] origin-top overflow-y-auto rounded-2xl border border-coral/20 bg-white p-1.5 shadow-xl transition duration-150 ${open ? "scale-y-100 opacity-100" : "pointer-events-none scale-y-95 opacity-0"}`}>
        {options.map(([k, l]) => (
          <li key={k}>
            <button type="button" role="option" aria-selected={k === value} onClick={() => { onChange(k); setOpen(false); }} className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[14.5px] ${k === value ? "bg-coral-wash text-coral-deep" : "hover:bg-milk"}`}>
              {l} {k === value && <ICheck className="h-4 w-4 shrink-0" />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="text-[13.5px] font-medium">{label}</span>
      {hint && <span className="block text-[12.5px] text-ink-soft">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function Modal({ title, children, onClose, onSave, onDelete, saveLabel = "Simpan ke draft" }: { title: string; children: React.ReactNode; onClose: () => void; onSave: () => void; onDelete?: () => void; saveLabel?: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={onClose}>
      <div className="sheet-up flex max-h-[92svh] w-full max-w-[640px] flex-col rounded-t-[28px] bg-white sm:rounded-[28px]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="flex items-start justify-between gap-3 px-6 pt-6">
          <h2 className="font-serif text-[22px]">{title}</h2>
          <button onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-coral-wash" aria-label="Tutup"><IClose className="h-[18px] w-[18px]" /></button>
        </div>
        <div className="mt-4 flex-1 space-y-4 overflow-y-auto px-6 pb-4">{children}</div>
        <div className="flex flex-wrap gap-3 border-t border-coral/15 px-6 py-4">
          <button onClick={onSave} className={`${btn} flex-1`}>{saveLabel}</button>
          <button onClick={onClose} className={btnSoft}>Batal</button>
          {onDelete && <button onClick={onDelete} className="inline-flex min-h-[42px] items-center rounded-full px-4 text-[14.5px] font-medium text-alert hover:bg-alert-wash">Hapus</button>}
        </div>
      </div>
    </div>
  );
}

const lines = (s: string, by: RegExp = /\n+/) => s.split(by).map((x) => x.trim()).filter(Boolean);
const newId = (prefix: string, ids: string[]) => {
  const n = Math.max(0, ...ids.map((i) => Number(i.replace(/\D/g, "")) || 0)) + 1;
  return `${prefix}${String(n).padStart(3, "0")}`;
};

/** semua flag yang dikenal di konten (untuk saran isian) */
export function knownFlags(c: Content) {
  const s = new Set<string>(["urgent", "soon", "unknown"]);
  c.rules.forEach((r) => s.add(r.when));
  c.ingredients.forEach((g) => g.contraindications.forEach((x) => s.add(x.flag)));
  c.questions.forEach((q) => q.options.forEach((o) => o.flag && s.add(o.flag)));
  return [...s].sort();
}
function FlagList({ id, flags }: { id: string; flags: string[] }) {
  return <datalist id={id}>{flags.map((f) => <option key={f} value={f} />)}</datalist>;
}

/* ---------------- pertanyaan ---------------- */

export function QuestionEditor({ q, content, onSave, onDelete, onClose }: { q: QuestionData; content: Content; onSave: (q: QuestionData) => void; onDelete?: () => void; onClose: () => void }) {
  const [d, setD] = useState<QuestionData>(() => JSON.parse(JSON.stringify(q)));
  const set = (p: Partial<QuestionData>) => setD((x) => ({ ...x, ...p }));
  const setOpt = (i: number, p: Partial<Opt>) => set({ options: d.options.map((o, j) => (j === i ? { ...o, ...p } : o)) });
  const flags = useMemo(() => knownFlags(content), [content]);
  const modules = useMemo(() => [...new Set(content.questions.map((x) => x.module))], [content]);
  const idx = content.questions.findIndex((x) => x.id === q.id);
  const earlier = content.questions.filter((x, i) => (idx < 0 || i < idx) && x.id !== q.id && x.type !== "text" && x.options.length);
  const multi = Array.isArray(d.cond);
  const single = !multi ? (d.cond as { q: string; in: string[] } | null | undefined) : null;
  const src = earlier.find((x) => x.id === single?.q);
  const safety = d.module === "safety";
  const save = () => {
    if (!d.prompt.trim()) return alert("Kalimat pertanyaan belum diisi.");
    if (d.type !== "text" && d.options.filter((o) => o.label.trim()).length < 2) return alert("Pertanyaan pilihan butuh minimal 2 pilihan jawaban.");
    const used = new Set<string>();
    const options = d.type === "text" ? [] : d.options.filter((o) => o.label.trim()).map((o) => {
      let v = o.v || o.label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") || "opsi";
      while (used.has(v)) v += "_2";
      used.add(v);
      const out: Opt = { v, label: o.label.trim() };
      if (o.note?.trim()) out.note = o.note.trim();
      if (o.flag?.trim()) out.flag = o.flag.trim();
      if (o.hint?.trim()) out.hint = o.hint.trim();
      if (o.advice?.trim()) out.advice = o.advice.trim();
      return out;
    });
    const cond = Array.isArray(d.cond) ? d.cond : d.cond?.q && d.cond.in.length ? d.cond : null;
    onSave({ ...d, options, cond, version: (q.version ?? 0) + (JSON.stringify(d) === JSON.stringify(q) ? 0 : 1) });
  };
  return (
    <Modal title={q.prompt ? "Edit pertanyaan" : "Pertanyaan baru"} onClose={onClose} onSave={save} onDelete={onDelete}>
      <FlagList id="flags-q" flags={flags} />
      <datalist id="mods">{modules.map((m) => <option key={m} value={m}>{moduleLabel(m)}</option>)}</datalist>
      <Field label="Pertanyaan"><textarea value={d.prompt} onChange={(e) => set({ prompt: e.target.value })} rows={2} className="inp" /></Field>
      <Field label="Keterangan di bawah pertanyaan" hint="Opsional"><input value={d.help ?? ""} onChange={(e) => set({ help: e.target.value || undefined })} className="inp" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Bagian">{safety ? <p className="inp bg-milk">Cek keamanan</p> : <input list="mods" value={d.module} onChange={(e) => set({ module: e.target.value })} className="inp" />}</Field>
        <Field label="Muncul di paket"><Pick value={d.tier} options={TIERS} onChange={(tier) => set({ tier })} /></Field>
      </div>
      <Field label="Jenis jawaban">
        <Pick value={d.type} options={[["single", "Pilih satu"], ["multi", "Pilih beberapa"], ["text", "Isian teks"]]} onChange={(type) => set({ type, options: type === "text" ? [] : d.options.length ? d.options : [{ v: "", label: "" }, { v: "", label: "" }] })} />
      </Field>
      {!safety && multi && (
        <Field label="Kapan pertanyaan ini muncul" hint="Kondisi gabungan dari beberapa jawaban.">
          <p className="inp bg-milk text-[14px]">
            {(d.cond as { q: string; in: string[] }[]).map((c) => {
              const q = content.questions.find((x) => x.id === c.q);
              return `${q?.prompt.slice(0, 36) ?? c.q} = ${c.in.map((v) => q?.options.find((o) => o.v === v)?.label ?? v).join(" / ")}`;
            }).join(" dan ")}
          </p>
          <button type="button" onClick={() => set({ cond: null })} className="mt-2 text-[13.5px] font-medium text-coral-deep">Ganti dengan satu kondisi</button>
        </Field>
      )}
      {!safety && !multi && (
        <Field label="Kapan pertanyaan ini muncul" hint="Untuk pertanyaan yang hanya muncul setelah jawaban tertentu.">
          <Pick
            value={single?.q ?? "__always"}
            options={[["__always", "Selalu muncul"], ...earlier.map((x) => [x.id, `Jika: ${x.prompt.slice(0, 60)}`] as [string, string])]}
            onChange={(v) => set({ cond: v === "__always" ? null : { q: v, in: [] } })}
          />
          {src && (
            <div className="mt-2 flex flex-wrap gap-2">
              {src.options.map((o) => {
                const on = single?.in.includes(o.v);
                return (
                  <button key={o.v} type="button" onClick={() => set({ cond: { q: src.id, in: on ? single!.in.filter((x) => x !== o.v) : [...(single?.in ?? []), o.v] } })} className={`rounded-full px-3.5 py-2 text-[13.5px] transition ${on ? "bg-coral text-white" : "border border-coral/25 bg-white hover:bg-coral-wash"}`}>
                    {on && "✓ "}{o.label}
                  </button>
                );
              })}
            </div>
          )}
        </Field>
      )}
      {d.type === "text" ? (
        <Field label="Contoh isian" hint="Teks samar di dalam kolom isian."><input value={d.placeholder ?? ""} onChange={(e) => set({ placeholder: e.target.value })} className="inp" /></Field>
      ) : (
        <Field label="Pilihan jawaban" hint={safety ? "Flag urgent = segera ke IGD, soon = periksa dalam 24 jam. Arahan tampil di hasil bila dipilih." : "Flag menghubungkan jawaban dengan aturan klinis (faktor atau kontraindikasi). Kosongkan bila tidak berpengaruh."}>
          <div className="space-y-2.5">
            {d.options.map((o, i) => (
              <div key={i} className="rounded-2xl bg-milk p-3">
                <div className="flex gap-2">
                  <input value={o.label} onChange={(e) => setOpt(i, { label: e.target.value })} placeholder={`Pilihan ${i + 1}`} className="inp flex-1" />
                  <button type="button" onClick={() => set({ options: d.options.filter((_, j) => j !== i) })} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-white" aria-label="Hapus pilihan"><IClose className="h-4 w-4" /></button>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-[150px_1fr]">
                  <input list="flags-q" value={o.flag ?? ""} onChange={(e) => setOpt(i, { flag: e.target.value })} placeholder="flag (opsional)" className="inp font-mono text-[13px]" />
                  {o.flag ? <input value={o.note ?? ""} onChange={(e) => setOpt(i, { note: e.target.value })} placeholder="Kalimat di halaman hasil (opsional)" className="inp" /> : <span />}
                  {(safety || o.flag === "urgent" || o.flag === "soon") && <input value={o.advice ?? ""} onChange={(e) => setOpt(i, { advice: e.target.value })} placeholder="Arahan untuk Mama" className="inp sm:col-span-2" />}
                </div>
              </div>
            ))}
            <button type="button" onClick={() => set({ options: [...d.options, { v: "", label: "" }] })} className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-coral-deep"><IPlus className="h-4 w-4" /> Tambah pilihan</button>
          </div>
        </Field>
      )}
    </Modal>
  );
}

/* ---------------- aturan ---------------- */

export function RuleEditor({ r, content, onSave, onDelete, onClose }: { r: Rule | null; content: Content; onSave: (r: Rule) => void; onDelete?: () => void; onClose: () => void }) {
  const [d, setD] = useState<Rule>(() => r ? { ...r } : { id: newId("RULE-", content.rules.map((x) => x.id)), when: "", priority: 50, action: "factor", title: "", detail: "", status: "draft", version: 0, source: "" });
  const set = (p: Partial<Rule>) => setD((x) => ({ ...x, ...p }));
  const flags = useMemo(() => knownFlags(content), [content]);
  const save = () => {
    if (!d.title.trim() || !d.when.trim()) return alert("Judul dan flag pemicu wajib diisi.");
    onSave({ ...d, when: d.when.trim(), priority: Number(d.priority) || 0, version: d.version + 1 });
  };
  return (
    <Modal title={r ? `Edit aturan ${r.id}` : "Aturan baru"} onClose={onClose} onSave={save} onDelete={onDelete}>
      <FlagList id="flags-r" flags={flags} />
      <Field label="Judul"><input value={d.title} onChange={(e) => set({ title: e.target.value })} className="inp" /></Field>
      <Field label="Penjelasan untuk Mama"><textarea value={d.detail} onChange={(e) => set({ detail: e.target.value })} rows={3} className="inp" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Jenis aturan"><Pick value={d.action} options={ACTIONS} onChange={(action) => set({ action })} /></Field>
        <Field label="Dipicu oleh flag" hint="Sama dengan flag di pilihan jawaban."><input list="flags-r" value={d.when} onChange={(e) => set({ when: e.target.value })} className="inp font-mono text-[14px]" /></Field>
        <Field label="Prioritas" hint="Angka lebih besar tampil lebih dulu."><input type="number" value={d.priority} onChange={(e) => set({ priority: Number(e.target.value) })} className="inp" /></Field>
        <Field label="Status"><Pick value={d.status} options={STATUSES as [Rule["status"], string][]} onChange={(status) => set({ status })} /></Field>
      </div>
      <Field label="Sumber / referensi"><input value={d.source} onChange={(e) => set({ source: e.target.value })} className="inp" /></Field>
    </Modal>
  );
}

/* ---------------- bahan aktif ---------------- */

export function IngredientEditor({ g, content, onSave, onDelete, onClose }: { g: Ingredient | null; content: Content; onSave: (g: Ingredient) => void; onDelete?: () => void; onClose: () => void }) {
  const [d, setD] = useState<Ingredient>(() => g ? JSON.parse(JSON.stringify(g)) : { id: newId("ING-", content.ingredients.map((x) => x.id)), name: "", synonyms: [], evidence: "Terbatas", summary: "", pros: [], cons: [], sideEffects: [], contraindications: [], stopWhen: "", refs: [], reviewedAt: "", status: "draft" });
  const [txt, setTxt] = useState(() => ({ syn: d.synonyms.join(", "), pros: d.pros.join("\n"), cons: d.cons.join("\n"), side: d.sideEffects.join(", "), refs: d.refs.join("\n") }));
  const set = (p: Partial<Ingredient>) => setD((x) => ({ ...x, ...p }));
  const flags = useMemo(() => knownFlags(content), [content]);
  const save = () => {
    if (!d.name.trim()) return alert("Nama bahan wajib diisi.");
    onSave({
      ...d,
      name: d.name.trim(),
      synonyms: lines(txt.syn, /[,;\n]+/),
      pros: lines(txt.pros),
      cons: lines(txt.cons),
      sideEffects: lines(txt.side, /[,;\n]+/),
      refs: lines(txt.refs),
      contraindications: d.contraindications.filter((c) => c.flag.trim()).map((c) => ({ flag: c.flag.trim(), reason: c.reason.trim() })),
      reviewedAt: new Date().toISOString().slice(0, 10),
    });
  };
  return (
    <Modal title={g ? `Edit ${g.name}` : "Bahan aktif baru"} onClose={onClose} onSave={save} onDelete={onDelete}>
      <FlagList id="flags-g" flags={flags} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama bahan"><input value={d.name} onChange={(e) => set({ name: e.target.value })} className="inp" /></Field>
        <Field label="Nama lain" hint="Pisahkan dengan koma"><input value={txt.syn} onChange={(e) => setTxt({ ...txt, syn: e.target.value })} className="inp" /></Field>
        <Field label="Tingkat bukti"><Pick value={EVIDENCE.includes(d.evidence) ? d.evidence : ""} placeholder={d.evidence} options={EVIDENCE.map((e) => [e, e] as [string, string])} onChange={(evidence) => set({ evidence })} /></Field>
        <Field label="Status"><Pick value={d.status} options={STATUSES as [Ingredient["status"], string][]} onChange={(status) => set({ status })} /></Field>
      </div>
      <Field label="Ringkasan untuk Mama"><textarea value={d.summary} onChange={(e) => set({ summary: e.target.value })} rows={3} className="inp" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pertimbangan" hint="Satu poin per baris"><textarea value={txt.pros} onChange={(e) => setTxt({ ...txt, pros: e.target.value })} rows={3} className="inp" /></Field>
        <Field label="Keterbatasan" hint="Satu poin per baris"><textarea value={txt.cons} onChange={(e) => setTxt({ ...txt, cons: e.target.value })} rows={3} className="inp" /></Field>
      </div>
      <Field label="Efek samping" hint="Pisahkan dengan koma"><input value={txt.side} onChange={(e) => setTxt({ ...txt, side: e.target.value })} className="inp" /></Field>
      <Field label="Interaksi dengan obat"><textarea value={d.interactions ?? ""} onChange={(e) => set({ interactions: e.target.value || undefined })} rows={2} className="inp" /></Field>
      <Field label="Dikecualikan otomatis bila" hint="Pilih flag jawaban yang membuat bahan ini tidak disarankan, beserta alasannya.">
        {d.contraText && <p className="mb-2 rounded-xl bg-amber-wash px-3 py-2 text-[13.5px] text-amber">Dari template: {d.contraText}</p>}
        <div className="space-y-2">
          {d.contraindications.map((c, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-2xl bg-milk p-3 sm:flex-row">
              <input list="flags-g" value={c.flag} onChange={(e) => set({ contraindications: d.contraindications.map((x, j) => (j === i ? { ...x, flag: e.target.value } : x)) })} placeholder="flag" className="inp font-mono text-[13px] sm:!w-[150px]" />
              <input value={c.reason} onChange={(e) => set({ contraindications: d.contraindications.map((x, j) => (j === i ? { ...x, reason: e.target.value } : x)) })} placeholder="Alasan yang tampil ke Mama" className="inp flex-1" />
              <button type="button" onClick={() => set({ contraindications: d.contraindications.filter((_, j) => j !== i) })} className="self-end rounded-full px-3 py-2 text-[13.5px] text-ink-soft hover:bg-white sm:self-auto">Hapus</button>
            </div>
          ))}
          <button type="button" onClick={() => set({ contraindications: [...d.contraindications, { flag: "", reason: "" }] })} className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-coral-deep"><IPlus className="h-4 w-4" /> Tambah kondisi</button>
        </div>
      </Field>
      <Field label="Kapan perlu berhenti"><input value={d.stopWhen} onChange={(e) => set({ stopWhen: e.target.value })} className="inp" /></Field>
      <Field label="Referensi" hint="Satu per baris"><textarea value={txt.refs} onChange={(e) => setTxt({ ...txt, refs: e.target.value })} rows={2} className="inp" /></Field>
    </Modal>
  );
}

/* ---------------- produk ---------------- */

export function ProductEditor({ p, content, onSave, onDelete, onClose }: { p: Product | null; content: Content; onSave: (p: Product) => void; onDelete?: () => void; onClose: () => void }) {
  const [d, setD] = useState<Product>(() => p ? JSON.parse(JSON.stringify(p)) : { id: newId("P-", content.products.map((x) => x.id)), brand: "", name: "", form: "Kapsul", origin: "", reg: "", composition: [], serving: "Per sajian", howTo: "", verified: false });
  const [unrev, setUnrev] = useState((p?.unreviewed ?? []).join(", "));
  const set = (x: Partial<Product>) => setD((o) => ({ ...o, ...x }));
  const ings: [string, string][] = content.ingredients.map((g) => [g.id, g.name]);
  const save = () => {
    if (!d.name.trim()) return alert("Nama produk wajib diisi.");
    const u = lines(unrev, /[,;\n]+/);
    const out: Product = { ...d, composition: d.composition.filter((c) => c.ing), ...(u.length ? { unreviewed: u } : {}) };
    if (!u.length) delete out.unreviewed;
    onSave(out);
  };
  return (
    <Modal title={p ? `Edit ${p.name}` : "Produk baru"} onClose={onClose} onSave={save} onDelete={onDelete}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Merek"><input value={d.brand} onChange={(e) => set({ brand: e.target.value })} className="inp" /></Field>
        <Field label="Nama produk"><input value={d.name} onChange={(e) => set({ name: e.target.value })} className="inp" /></Field>
        <Field label="Bentuk"><Pick value={d.form} options={["Kapsul", "Tablet", "Minuman serbuk", "Minuman siap minum", "Cookies", "Teh", "Lainnya"].map((f) => [f, f] as [string, string])} onChange={(form) => set({ form })} /></Field>
        <Field label="Aturan pakai"><input value={d.howTo} onChange={(e) => set({ howTo: e.target.value })} className="inp" /></Field>
        <Field label="Izin edar" hint="Opsional"><input value={d.reg} onChange={(e) => set({ reg: e.target.value })} placeholder="mis. BPOM" className="inp" /></Field>
        <Field label="Asal" hint="Opsional"><input value={d.origin} onChange={(e) => set({ origin: e.target.value })} placeholder="mis. Indonesia" className="inp" /></Field>
      </div>
      <Field label="Komposisi bahan aktif per sajian" hint="Hanya bahan yang ada di daftar bahan aktif yang dicocokkan.">
        <div className="space-y-2">
          {d.composition.map((c, i) => (
            <div key={i} className="flex flex-col gap-2 rounded-2xl bg-milk p-3 sm:flex-row sm:items-center">
              <div className="flex-1"><Pick value={c.ing} options={ings} onChange={(ing) => set({ composition: d.composition.map((x, j) => (j === i ? { ...x, ing } : x)) })} placeholder="Pilih bahan" /></div>
              <input value={c.amount} onChange={(e) => set({ composition: d.composition.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)) })} placeholder="Kadar, mis. 300 mg" className="inp sm:!w-[160px]" />
              <button type="button" onClick={() => set({ composition: d.composition.filter((_, j) => j !== i) })} className="self-end rounded-full px-3 py-2 text-[13.5px] text-ink-soft hover:bg-white sm:self-auto">Hapus</button>
            </div>
          ))}
          <button type="button" onClick={() => set({ composition: [...d.composition, { ing: "", amount: "" }] })} className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-coral-deep"><IPlus className="h-4 w-4" /> Tambah bahan</button>
        </div>
      </Field>
      <Field label="Bahan lain yang belum dinilai" hint="Pisahkan dengan koma. Selama diisi, produk tidak direkomendasikan."><input value={unrev} onChange={(e) => setUnrev(e.target.value)} className="inp" /></Field>
      <Field label="Link pembelian" hint="Opsional"><input value={d.link ?? ""} onChange={(e) => set({ link: e.target.value || undefined })} placeholder="https://" className="inp" /></Field>
      <button type="button" onClick={() => set({ verified: !d.verified })} className="flex w-full items-center gap-3 rounded-2xl bg-milk p-4 text-left">
        <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${d.verified ? "border-coral bg-coral text-white" : "border-coral/40 bg-white"}`}>{d.verified && <ICheck className="h-4 w-4" />}</span>
        <span className="text-[14.5px]">Label dan komposisi sudah diverifikasi tim forMama</span>
      </button>
    </Modal>
  );
}

/* ---------------- kontak rujukan ---------------- */

export function ReferralEditor({ r, content, onSave, onDelete, onClose }: { r: Referral | null; content: Content; onSave: (r: Referral) => void; onDelete?: () => void; onClose: () => void }) {
  const [d, setD] = useState<Referral>(() => r ? { ...r } : { id: newId("R-", content.referrals.map((x) => x.id)), name: "", kind: "", forWhat: "", phone: "", link: "", hours: "" });
  const set = (p: Partial<Referral>) => setD((x) => ({ ...x, ...p }));
  return (
    <Modal title={r ? `Edit ${r.name}` : "Kontak baru"} onClose={onClose} onSave={() => (d.name.trim() ? onSave(d) : alert("Nama wajib diisi."))} onDelete={onDelete}>
      <Field label="Nama layanan / orang"><input value={d.name} onChange={(e) => set({ name: e.target.value })} className="inp" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Jenis"><Pick value={d.kind} options={["Konselor laktasi", "Dokter anak", "Dokter kandungan", "Rumah sakit / klinik", "Lainnya"].map((x) => [x, x] as [string, string])} onChange={(kind) => set({ kind })} /></Field>
        <Field label="Jam layanan"><input value={d.hours} onChange={(e) => set({ hours: e.target.value })} className="inp" /></Field>
        <Field label="Nomor WhatsApp / telepon"><input value={d.phone} onChange={(e) => set({ phone: e.target.value })} className="inp" inputMode="tel" /></Field>
        <Field label="Link" hint="Opsional"><input value={d.link} onChange={(e) => set({ link: e.target.value })} className="inp" /></Field>
      </div>
      <Field label="Ditampilkan untuk kondisi" hint="Catatan untuk tim"><input value={d.forWhat} onChange={(e) => set({ forWhat: e.target.value })} className="inp" /></Field>
    </Modal>
  );
}

/* ---------------- impor ---------------- */

export function ImportPanel({ content, onApply }: { content: Content; onApply: (c: Partial<Content>, summary: string) => void }) {
  const [res, setRes] = useState<ImportResult | null>(null);
  const [file, setFile] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const read = async (f: File) => {
    setBusy(true);
    setErr("");
    setRes(null);
    setFile(f.name);
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(await f.arrayBuffer());
      const sheets: Sheets = {};
      for (const n of wb.SheetNames) sheets[n] = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: "" });
      setRes(importTemplate(sheets, content));
    } catch {
      setErr("File tidak bisa dibaca. Pastikan formatnya .xlsx dari template MilkSense.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_1.2fr]">
      <section className={`${card} p-5 md:p-6`}>
        <h2 className="font-serif text-[22px]">Unggah template</h2>
        <p className="mt-1 text-[14.5px] text-ink-soft">Pilih file spreadsheet yang sudah diisi tim forMama. Data dibaca dulu, lalu bisa dicek sebelum diterapkan.</p>
        <label className={`mt-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-coral/30 bg-milk px-4 py-10 text-center transition hover:border-coral hover:bg-coral-wash ${busy ? "opacity-60" : ""}`}>
          <IPlus className="h-6 w-6 text-coral" />
          <span className="text-[15px] font-medium">{busy ? "Membaca file…" : file || "Pilih file .xlsx"}</span>
          <span className="text-[13px] text-ink-soft">Nama sheet jangan diubah</span>
          <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(e) => e.target.files?.[0] && read(e.target.files[0])} />
        </label>
        <a href="/template-data-milksense.xlsx" download className="mt-4 inline-flex text-[14.5px] font-medium text-coral-deep underline underline-offset-2">Unduh template kosong</a>
        {err && <p className="mt-4 rounded-2xl bg-alert-wash px-4 py-3 text-[14px] text-alert">{err}</p>}
      </section>
      <section className={`${card} p-5 md:p-6`}>
        <h2 className="font-serif text-[22px]">Hasil pembacaan</h2>
        {!res ? (
          <p className="mt-2 text-[14.5px] text-ink-soft">Belum ada file yang dibaca.</p>
        ) : (
          <>
            {res.counts.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {res.counts.map((c) => (
                  <div key={c.label} className="rounded-2xl bg-milk p-3"><b className="block font-serif text-[24px] font-normal leading-none">{c.n}</b><span className="mt-1 block text-[13px] text-ink-soft">{c.label}</span></div>
                ))}
              </div>
            )}
            {res.warnings.length > 0 && (
              <div className="mt-4 rounded-2xl bg-amber-wash p-4">
                <p className="flex items-center gap-2 text-[14px] font-medium text-amber"><IAlert className="h-4 w-4" /> Perlu diperhatikan</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13.5px] text-[#6B4510]">{res.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
              </div>
            )}
            {res.counts.length > 0 && (
              <>
                <p className="mt-4 text-[13.5px] text-ink-soft">Bagian yang ada datanya akan menggantikan isi lama. Bagian yang kosong di spreadsheet tidak diubah.</p>
                <button onClick={() => { onApply(res.content, res.counts.map((c) => `${c.n} ${c.label.toLowerCase()}`).join(", ")); setRes(null); setFile(""); }} className={`${btn} mt-4 w-full`}>Terapkan ke draft</button>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/* ---------------- riwayat versi ---------------- */

type Ver = { version: number; note: string; created_at: string };
export function VersionsPanel({ live, onLoad, onDefault }: { live: number; onLoad: (c: Content, v: number) => void; onDefault: () => void }) {
  const [list, setList] = useState<Ver[] | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/admin/versions").then(async (r) => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setList(j.versions ?? []);
    }).catch((e) => setErr(e.message || "Gagal memuat riwayat."));
  }, [live]);
  const load = async (v: number) => {
    setBusy(v);
    try {
      const r = await fetch(`/api/admin/versions?v=${v}`);
      const j = await r.json();
      if (!r.ok || !j.data) throw new Error(j.error);
      onLoad(j.data as Content, v);
    } catch {
      setErr("Versi tidak bisa dibuka.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="mt-6 grid gap-3">
      {err && <p className="rounded-2xl bg-alert-wash px-4 py-3 text-[14px] text-alert">{err}</p>}
      {!list && !err && <p className="text-[14.5px] text-ink-soft">Memuat riwayat…</p>}
      {list?.length === 0 && <p className={`${card} p-6 text-center text-[14.5px] text-ink-soft`}>Belum ada versi tersimpan. Aplikasi masih memakai konten bawaan.</p>}
      {list?.map((v) => (
        <div key={v.version} className={`${card} flex flex-wrap items-center gap-4 p-5`}>
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-serif text-[15px] ${v.version === live ? "bg-coral text-white" : "bg-milk text-ink"}`}>v{v.version}</span>
          <div className="min-w-0 flex-1">
            <p className="text-[15.5px]">{v.note || "Tanpa catatan"}</p>
            <p className="text-[13px] text-ink-soft">{new Date(v.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}{v.version === live ? " · sedang dipakai" : ""}</p>
          </div>
          {v.version !== live && (
            <button disabled={busy === v.version} onClick={() => load(v.version)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-coral/30 bg-white px-4 text-[14px] hover:bg-coral-wash"><IUndo className="h-4 w-4" /> {busy === v.version ? "Membuka…" : "Kembalikan ke versi ini"}</button>
          )}
        </div>
      ))}
      <button onClick={onDefault} className="mt-2 justify-self-start text-[14px] font-medium text-coral-deep underline underline-offset-2">Kembalikan ke konten contoh bawaan</button>
    </div>
  );
}

/* ---------------- masuk ---------------- */

export function Login({ configured, onDone }: { configured: boolean; onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) onDone();
    else setErr(j.error ?? "Gagal masuk.");
  };
  return (
    <div className="grid min-h-[100svh] place-items-center bg-milk px-4">
      <form onSubmit={submit} className={`${card} w-full max-w-[400px] p-7`}>
        <span className="block font-serif text-[26px] font-semibold tracking-[-0.02em]">MilkSense</span>
        <span className="mt-1 inline-flex rounded-full bg-coral-wash px-2.5 py-0.5 text-[12px] font-medium text-coral-deep">Admin klinis</span>
        {!configured ? (
          <p className="mt-6 rounded-2xl bg-amber-wash px-4 py-3 text-[14px] text-amber">Admin belum diaktifkan di server.</p>
        ) : (
          <>
            <label className="mt-6 block text-[13.5px] font-medium" htmlFor="pw">Kata sandi</label>
            <input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className="inp mt-1.5" autoFocus />
            {err && <p className="mt-3 text-[14px] text-alert">{err}</p>}
            <button disabled={busy || !pw} className={`${btn} mt-5 w-full`}>{busy ? "Memeriksa…" : "Masuk"}</button>
          </>
        )}
      </form>
      <style>{INP_CSS}</style>
    </div>
  );
}

export const INP_CSS = `.inp{width:100%;min-height:44px;border:1px solid rgba(18,124,122,.25);border-radius:16px;padding:10px 14px;font-size:15px;background:#fff}.inp:focus{outline:none;border-color:#127C7A;box-shadow:0 0 0 4px #E7F4F2}`;
