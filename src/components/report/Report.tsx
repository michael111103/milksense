"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { activeQuestions, QUESTIONS, tierAllows, type Tier } from "@/lib/bank";
import type { Result } from "@/lib/engine";
import type { Ingredient } from "@/lib/knowledge";
import type { Product } from "@/lib/products";
import { REFERRALS } from "@/lib/content";
import { useContentVersion } from "@/components/ContentProvider";
import { clearSession, type Session } from "@/lib/store";
import { tierName } from "@/lib/tiers";

const WA = "https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya sudah mengisi MilkSense dan ingin konsultasi.");

/** Langkah per faktor (template klinis contoh; dipakai juga bila penjelasan AI gagal). */
const PLAN: Record<string, { t: string; d: string; level: "Mudah" | "Sedang" }> = {
  "RULE-010": { t: "Tambah sesi menyusu atau pumping jadi 8–12 kali per 24 jam", d: "Termasuk satu sesi di malam hari. Frekuensi adalah sinyal utama tubuh untuk memproduksi ASI.", level: "Sedang" },
  "RULE-011": { t: "Minta konselor laktasi menilai pelekatan", d: "Nyeri yang berlangsung lama bukan hal yang harus ditahan. Penilaian langsung lebih akurat dari wawancara.", level: "Mudah" },
  "RULE-012": { t: "Pantau popok basah dan berat badan si kecil", d: "Catat jumlah popok basah per hari dan jadwalkan penimbangan.", level: "Mudah" },
  "RULE-013": { t: "Ukur puting, lalu sesuaikan ukuran corong pompa", d: "Corong yang pas membuat pumping tidak sakit dan pengosongan lebih efektif.", level: "Mudah" },
  "RULE-014": { t: "Gunakan pompa elektrik double untuk sebagian besar sesi", d: "Pompa wearable praktis, tapi sering kurang kuat untuk menjaga produksi.", level: "Sedang" },
  "RULE-015": { t: "Diskusikan obat yang sedang diminum dengan dokter", d: "Jangan menghentikan obat resep sendiri. Dokter dapat menimbang alternatifnya.", level: "Mudah" },
  "RULE-016": { t: "Konsultasikan kondisi hormonal dengan dokter", d: "Kondisi seperti tiroid atau PCOS dapat memengaruhi produksi ASI dan perlu evaluasi.", level: "Sedang" },
  "RULE-017": { t: "Jadwalkan evaluasi langsung dengan konselor laktasi", d: "Untuk menyusun rencana yang realistis sesuai riwayat Mama.", level: "Mudah" },
};
const GENERIC = [
  { t: "Pertahankan 8–12 sesi menyusu atau pumping per 24 jam", d: "Kebiasaan Mama sudah sesuai anjuran, jaga konsistensinya.", level: "Mudah" as const },
  { t: "Catat popok basah dan sesi harian selama seminggu", d: "Catatan ini membantu konselor membaca kondisi Mama dengan cepat.", level: "Mudah" as const },
  { t: "Jadwalkan penilaian langsung bila ASI tetap terasa kurang", d: "Ada penyebab yang hanya terlihat lewat pengamatan langsung.", level: "Sedang" as const },
];
const EVIDENCE: Record<string, number> = { "belum ada bukti": 1, "sangat terbatas": 1, terbatas: 2, rendah: 2, "rendah–sedang": 3, sedang: 3, kuat: 4 };

type Sec = { id: string; title: string; need?: Tier };
type Group = { n: number; title: string; items: Sec[] };

export function Report({ s, r, sample = false, onClose }: { s: Session; r: Result; sample?: boolean; onClose?: () => void }) {
  const modal = !!onClose;
  const safe = r.triage.level === "ok";
  const tier = s.tier;
  const main = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState(0);

  const groups: Group[] = useMemo(() => {
    const g: Group[] = [
      { n: 1, title: "Ringkasan", items: [{ id: "inti", title: "Inti hasil Mama" }, ...(safe ? [{ id: "fokus", title: "Fokus minggu ini" }] : [])] },
      {
        n: 2,
        title: "Temuan",
        items: [
          { id: "keamanan", title: "Cek keamanan" },
          ...(safe ? [{ id: "faktor", title: "Yang paling berpengaruh" }, { id: "pola", title: "Pola menyusu & pumping" }] : []),
          ...(safe && r.needInfo ? [{ id: "info", title: "Informasi yang belum cukup" }] : []),
        ],
      },
    ];
    if (safe)
      g.push({
        n: 3,
        title: "Rekomendasi",
        items: [
          { id: "langkah", title: "Action plan lengkap", need: "advanced" },
          { id: "booster", title: "Bahan aktif ASI booster", need: "basic" },
          { id: "produk", title: "Produk yang sesuai" },
        ],
      });
    g.push({
      n: safe ? 4 : 3,
      title: "Tindak lanjut",
      items: [
        { id: "bantuan", title: "Kapan perlu bantuan" },
        ...(safe ? [{ id: "tujuh", title: "Rencana 7 hari", need: "advanced" as Tier }] : []),
        { id: "rujukan", title: "Pendampingan forMama" },
        { id: "kesimpulan", title: "Kesimpulan" },
      ],
    });
    return g;
  }, [safe, r.needInfo]);
  const flat = groups.flatMap((g) => g.items);

  // scroll-spy: bagian aktif = bagian terakhir yang judulnya sudah melewati atas panel
  const onScroll = useCallback(() => {
    const el = main.current;
    if (!el) return;
    const top = el.scrollTop + 140;
    let a = 0;
    flat.forEach((x, i) => {
      const sec = document.getElementById(x.id);
      if (sec && sec.offsetTop <= top) a = i;
    });
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) a = flat.length - 1;
    setActive(a);
    setSeen((v) => Math.max(v, a));
  }, [flat]);
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    let raf = 0;
    const h = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(onScroll);
    };
    el.addEventListener("scroll", h, { passive: true });
    onScroll();
    return () => el.removeEventListener("scroll", h);
  }, [onScroll]);

  // daftar isi mengikuti bagian aktif
  useEffect(() => {
    document.querySelector(`[data-nav="${flat[active]?.id}"]`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active, flat]);

  const go = (id: string) => {
    const el = main.current;
    const sec = document.getElementById(id);
    if (el && sec) el.scrollTo({ top: sec.offsetTop - 24, behavior: "smooth" });
  };

  const facts = useFacts(s);
  const steps = (r.factors.length ? r.factors.filter((f) => PLAN[f.id]).map((f) => PLAN[f.id]) : GENERIC).slice(0, 5);
  const date = new Date(s.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const shortDate = new Date(s.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  const can = (need?: Tier) => !need || tierAllows(tier, need);
  const cv = useContentVersion();
  const summary = safe
    ? r.factors.length
      ? `Hasil MilkSense (${date}): ${facts.method ?? "cara menyusui belum diisi"}. Kemungkinan faktor: ${r.factors.map((f) => f.title.toLowerCase()).join("; ")}.`
      : `Hasil MilkSense (${date}): ${facts.method ?? ""}. Tidak ada faktor yang menonjol dari wawancara.`
    : `Hasil MilkSense (${date}): ditemukan tanda yang perlu diperiksa tenaga kesehatan (${r.triage.reasons.join("; ")}).`;

  return (
    <div className={`report flex flex-col bg-white print:static print:block ${modal ? "h-full" : "fixed inset-0 z-30"}`}>
      {/* bilah atas */}
      <header className="flex h-[64px] shrink-0 items-center justify-between gap-3 border-b border-ink/[0.08] px-4 md:h-[72px] md:px-8 print:hidden">
        {modal ? (
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 rounded-full border border-[#3FA58A]/40 bg-[#F0F8F4] px-3 py-1 text-[13px] font-medium text-[#2F7A64]">Contoh hasil</span>
            <span className="truncate font-sans text-[17px] font-medium md:text-[19px]">Seperti ini hasil yang Mama dapat</span>
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-2.5 md:gap-3.5">
            <Logo small />
            <span className="hidden text-ink/25 sm:inline">/</span>
            <span className="hidden truncate text-[15px] font-medium sm:inline">{tierName(tier)}</span>
            <span className="hidden shrink-0 rounded-full bg-ink/[0.05] px-3 py-1 text-[13px] text-ink-soft md:inline">Hasil · {shortDate}</span>
          </div>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {modal ? (
            <>
              <span className="hidden text-[13.5px] text-ink-soft md:block">Esc untuk tutup</span>
              <button onClick={onClose} aria-label="Tutup" className="grid h-10 w-10 place-items-center rounded-full bg-milk text-[20px] text-ink-soft hover:text-ink">×</button>
            </>
          ) : (
            <>
              <ShareBtn text={summary} />
              {can("advanced") ? (
                <button onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-3.5 text-[14.5px] font-medium text-white transition hover:bg-[#000000] sm:px-4">
                  <IconDown /> <span className="hidden sm:inline">Unduh PDF</span>
                </button>
              ) : (
                <Link href="/paket" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-3.5 text-[14.5px] font-medium text-white sm:px-4" title="PDF tersedia di Milk Supply Insight">
                  <IconLock light /> <span className="hidden sm:inline">Unduh PDF</span>
                </Link>
              )}
            </>
          )}
        </div>
      </header>

      {/* navigasi HP */}
      <div className="shrink-0 border-b border-ink/[0.08] lg:hidden print:hidden">
        <div className="h-1 bg-ink/[0.06]"><div className="h-full bg-[#3FA58A] transition-[width] duration-500" style={{ width: `${((seen + 1) / flat.length) * 100}%` }} /></div>
        <nav className="flex gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none]" aria-label="Bagian hasil">
          {flat.map((x, i) => (
            <button key={x.id} data-nav={x.id} onClick={() => go(x.id)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] transition ${i === active ? "bg-ink text-white" : i <= seen ? "bg-[#DCEFE6] text-[#2F6A49]" : "bg-ink/[0.05] text-ink-soft"}`}>
              {x.title}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex min-h-0 flex-1 print:block">
        {/* daftar isi */}
        <aside className="hidden w-[330px] shrink-0 overflow-y-auto border-r border-ink/[0.06] px-6 py-7 [scrollbar-width:thin] lg:block xl:w-[360px] print:hidden">
          <div className="rounded-[20px] border border-ink/10 p-5">
            <div className="flex items-baseline justify-between">
              <p className="text-[16px] font-medium">Panduan baca</p>
              <p className="text-[13.5px] text-ink-soft">{seen + 1} dari {flat.length} bagian</p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.08]">
              <div className="h-full rounded-full bg-[#3FA58A] transition-[width] duration-500" style={{ width: `${((seen + 1) / flat.length) * 100}%` }} />
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">Sekitar 5 menit untuk membaca semua. Mama bisa berhenti dan kembali kapan saja.</p>
          </div>
          {safe && (
            <button onClick={() => go("fokus")} className="arrow-btn mt-3 flex w-full items-center justify-between gap-3 rounded-[20px] bg-ink p-5 text-left text-white">
              <span>
                <span className="block text-[12.5px] tracking-[0.06em] text-white/60">BURU-BURU?</span>
                <span className="mt-1 block text-[16px] leading-snug">Langsung ke langkah minggu ini</span>
              </span>
              <svg viewBox="0 0 20 20" className="arrow h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10h11M11 5.5 15.5 10 11 14.5" /></svg>
            </button>
          )}
          {!safe && (
            <a href="tel:112" className="mt-3 flex w-full items-center justify-between rounded-[20px] bg-alert p-5 text-white">
              <span className="text-[16px] leading-snug">Butuh bantuan sekarang? Telepon 112</span>
            </a>
          )}

          <nav className="mt-7 space-y-5" aria-label="Daftar isi hasil">
            {groups.map((g) => {
              const idxs = g.items.map((x) => flat.indexOf(x));
              const done = Math.max(...idxs) < seen || (Math.max(...idxs) <= seen && active > Math.max(...idxs));
              const cur = idxs.includes(active);
              return (
                <div key={g.title}>
                  <p className="flex items-center gap-3 text-[15.5px] font-medium">
                    <span className={`grid h-7 w-7 place-items-center rounded-full text-[13px] transition ${done ? "bg-[#3FA58A] text-white" : cur ? "bg-ink text-white" : "border border-ink/20 text-ink-soft"}`}>{done ? "✓" : g.n}</span>
                    {g.title}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {g.items.map((x) => {
                      const i = flat.indexOf(x);
                      const on = i === active;
                      const ok = i < active || (i <= seen && !on);
                      const locked = !can(x.need);
                      return (
                        <li key={x.id}>
                          <button
                            data-nav={x.id}
                            onClick={() => go(x.id)}
                            aria-current={on ? "true" : undefined}
                            className={`ml-3 flex w-[calc(100%-12px)] items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition ${on ? "border border-ink/10 bg-white text-ink shadow-[0_6px_18px_-12px_rgba(58,51,64,0.4)]" : ok ? "text-ink-soft hover:text-ink" : "text-ink/40 hover:text-ink/70"}`}
                          >
                            {on ? <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3FA58A] ring-4 ring-[#3FA58A]/15" /> : ok ? <span className="w-2.5 shrink-0 text-[13px] text-[#3FA58A]">✓</span> : <span className="h-2 w-2 shrink-0 rounded-full border border-ink/25" />}
                            <span className="flex-1">{x.title}</span>
                            {locked && <IconLock />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="mt-8 rounded-[20px] bg-coral-wash p-5">
            <p className="text-[15px] font-medium">Butuh pendampingan langsung?</p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">Konselor laktasi forMama siap membantu.</p>
            <a href={WA} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-10 items-center rounded-full bg-white px-4 text-[14px] font-medium">Chat WhatsApp</a>
          </div>
        </aside>

        {/* isi */}
        <main ref={main} className="relative min-w-0 flex-1 overflow-y-auto scroll-smooth print:overflow-visible">
          <div className="mx-auto max-w-[920px] px-4 pb-40 pt-6 md:px-10 md:pt-10 print:max-w-none print:px-0 print:pb-0">
            <PrintHead s={s} date={date} />

            {/* 1. RINGKASAN */}
            <Section id="inti">
              <div className="relative isolate overflow-hidden rounded-[28px] p-5 md:p-9">
                <div className="absolute inset-0 -z-10 bg-[#FFEFE6] print:bg-[linear-gradient(120deg,#FFD0B8,#FFD2BE_55%,#D3E3F4)]" aria-hidden>
                  <span className="blob print:hidden left-[-15%] top-[-25%] h-[70%] w-[60%] bg-[#FFC4A8]" />
                  <span className="blob print:hidden right-[-15%] top-[-15%] h-[70%] w-[55%] bg-[#FFB596] [animation-delay:-6s]" />
                  <span className="blob print:hidden bottom-[-30%] left-[20%] h-[70%] w-[50%] bg-[#FFE3A3] [animation-delay:-11s]" />
                  <span className="blob print:hidden bottom-[-25%] right-[0%] h-[60%] w-[45%] bg-[#B9D3EF] [animation-delay:-3s]" />
                </div>
                <p className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full bg-white/80 px-4 py-2 text-[13.5px] backdrop-blur">
                  {facts.method && <b className="font-medium text-[#2F7A64]">{facts.method}</b>}
                  {facts.age && <span>Si kecil {facts.age.toLowerCase()}</span>}
                  <span className="text-ink-soft">{date}</span>
                </p>
                <h1 className="mt-6 font-sans text-[30px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[48px]">
                  {!safe
                    ? "Utamakan pemeriksaan tenaga kesehatan dulu."
                    : r.factors.length
                      ? `Ada ${r.factors.length} hal yang paling mungkin memengaruhi ASI Mama, dan yang pertama bisa diperbaiki minggu ini.`
                      : r.counsel.length
                        ? `Ada ${r.counsel.length} hal yang sebaiknya Mama diskusikan dengan konselor laktasi.`
                        : "Kebiasaan menyusu Mama sudah sesuai anjuran. Langkah berikutnya: pastikan lewat penilaian langsung."}
                </h1>

                {!safe ? (
                  <div className={`mt-6 rounded-[22px] p-5 ${r.triage.level === "urgent" ? "bg-alert text-white" : "bg-white/85"}`}>
                    <p className="text-[17px] font-medium">{r.triage.level === "urgent" ? "Segera cari pertolongan medis sekarang" : "Periksakan ke dokter, bidan, atau konselor dalam 24 jam"}</p>
                    <ul className="mt-2 space-y-1 text-[15px]">{r.triage.reasons.map((x) => <li key={x}>• {x}</li>)}</ul>
                    <a href="tel:112" className={`mt-4 inline-flex h-11 items-center rounded-full px-5 text-[15px] font-medium print:hidden ${r.triage.level === "urgent" ? "bg-white text-alert" : "bg-ink text-white"}`}>Telepon 112</a>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-5 rounded-[22px] bg-white/80 p-5 backdrop-blur md:grid-cols-[auto_1fr] md:p-6">
                    <Ring value={facts.completeness} />
                    <div>
                      <p className="text-[12.5px] tracking-[0.06em] text-ink-soft">KELENGKAPAN DATA</p>
                      <p className="mt-1 text-[16px] font-medium leading-snug">
                        {facts.completeness >= 90 ? "Data lengkap, hasil bisa dibaca dengan yakin." : "Hasil sudah bisa dipakai. Data tambahan membuat analisisnya lebih tajam."}
                      </p>
                      <p className="mt-4 text-[12.5px] tracking-[0.06em] text-ink-soft">PERJALANAN MAMA</p>
                      <Journey step={2} />
                    </div>
                  </div>
                )}
                <Copyable label="Ringkasan untuk dibawa saat konsultasi" text={summary} />
              </div>
            </Section>

            {safe && (
              <Section id="fokus">
                <div className="rounded-[26px] bg-[#0F1A2B] p-5 text-white md:p-7">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-[18px] font-medium">Fokus minggu ini <span className="ml-2 text-[14px] font-normal text-white/50">{Math.min(3, steps.length)} langkah · 7 hari</span></p>
                    {can("advanced") && <button onClick={() => go("langkah")} className="text-[14px] text-white/80 hover:text-white print:hidden">Lihat semua →</button>}
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    {steps.slice(0, 3).map((x, i) => {
                      const open = can("advanced") || i === 0;
                      return (
                        <div key={x.t} className={`rounded-2xl p-4 ring-1 ring-white/10 ${open ? "bg-white/[0.04]" : "bg-white/[0.02]"}`}>
                          <div className="flex items-center justify-between">
                            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-[13px]">{i + 1}</span>
                            <span className={`text-[13px] ${x.level === "Mudah" ? "text-[#FFB596]" : "text-[#FFD37A]"}`}>{x.level}</span>
                          </div>
                          <p className={`mt-4 text-[15.5px] leading-snug ${open ? "" : "select-none blur-[5px]"}`}>{x.t}</p>
                        </div>
                      );
                    })}
                  </div>
                  {!can("advanced") && (
                    <Link href="/paket" className="mt-4 inline-flex items-center gap-2 text-[14px] text-white/80 hover:text-white print:hidden"><IconLock light /> Buka semua langkah di Milk Supply Insight</Link>
                  )}
                </div>
                <div className="mt-5 rounded-[22px] border border-ink/[0.08] p-5 md:p-6">
                  <p className="text-[12.5px] tracking-[0.06em] text-ink-soft">CARA MEMBACA HASIL INI</p>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {[
                      ["Panduan, bukan diagnosis", "Hasil disusun dari aturan klinis forMama berdasarkan jawaban Mama."],
                      ["Mulai dari pengosongan", "Perbaikan frekuensi dan cara menyusui didahulukan sebelum booster."],
                      ["Pantau 7 hari", "Catat perubahannya, lalu evaluasi bersama konselor bila perlu."],
                    ].map(([t, d], i) => (
                      <div key={t} className="rounded-2xl bg-milk p-4">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#2F7A64]">{["✎", "◎", "◷"][i]}</span>
                        <p className="mt-3 text-[15px] font-medium">{t}</p>
                        <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Section>
            )}

            {/* 2. TEMUAN */}
            <Section id="keamanan" chip="02 Temuan" title="Cek keamanan Mama & si kecil">
              <div className="grid gap-3 md:grid-cols-2">
                <div className={`rounded-[22px] p-5 ${r.triage.reasons.length ? "bg-amber-wash" : "bg-[#F0F8F4]"}`}>
                  <p className="flex items-center gap-2 text-[15px] font-medium">
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-[12px] text-white ${r.triage.reasons.length ? "bg-amber" : "bg-[#3FA58A]"}`}>{r.triage.reasons.length ? "!" : "✓"}</span>
                    Tanda bahaya
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed">{r.triage.reasons.length ? r.triage.reasons.join("; ") : "Tidak ada tanda bahaya dari jawaban Mama."}</p>
                  {r.triage.advice.map((t) => <p key={t} className="mt-2 text-[14.5px] font-medium leading-relaxed text-[#6B4510]">{t}</p>)}
                </div>
                <div className={`rounded-[22px] p-5 ${r.counsel.length ? "bg-sky" : "bg-[#F0F8F4]"}`}>
                  <p className="flex items-center gap-2 text-[15px] font-medium">
                    <span className={`grid h-6 w-6 place-items-center rounded-full text-[12px] text-white ${r.counsel.length ? "bg-sky-deep" : "bg-[#3FA58A]"}`}>{r.counsel.length ? "i" : "✓"}</span>
                    Perlu didiskusikan dengan konselor
                  </p>
                  {r.counsel.length ? (
                    <ul className="mt-2 space-y-1 text-[15px] leading-relaxed">{r.counsel.map((x) => <li key={x}>• {x}</li>)}</ul>
                  ) : (
                    <p className="mt-2 text-[15px] leading-relaxed">Tidak ada hal yang perlu didiskusikan khusus dari jawaban Mama.</p>
                  )}
                  {r.counsel.length > 0 && (
                    <a href={"https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya ingin konsultasi setelah mengisi MilkSense.")} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-medium text-white print:hidden">Konsultasi dengan konselor forMama</a>
                  )}
                </div>
              </div>
              <p className="mt-3 text-[14px] text-ink-soft">Cek keamanan selalu gratis dan selalu dijalankan lebih dulu. Bila ada tanda bahaya, rekomendasi booster dihentikan.</p>
            </Section>

            {safe && (
              <Section id="faktor" title="Yang paling berpengaruh">
                {r.factors.length ? (
                  <div className="rounded-[22px] border border-ink/[0.08] p-5 md:p-6">
                    <p className="text-[12.5px] tracking-[0.06em] text-ink-soft">PERKIRAAN PENGARUH, DIURUTKAN</p>
                    <div className="mt-5 space-y-5">
                      {r.factors.map((f, i) => {
                        const w = Math.max(0.25, f.priority / Math.max(...r.factors.map((x) => x.priority)) - i * 0.12);
                        return (
                          <div key={f.id}>
                            <div className="flex items-baseline justify-between gap-3">
                              <p className="text-[16px] font-medium">{f.title}</p>
                              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12.5px] ${i === 0 ? "bg-coral text-white" : "bg-ink/[0.06] text-ink-soft"}`}>{i === 0 ? "Prioritas" : `#${i + 1}`}</span>
                            </div>
                            <div className="mt-2 h-3 overflow-hidden rounded-full bg-ink/[0.06]">
                              <Bar w={w} className="bg-gradient-to-r from-[#2A9592] to-[#FFB596]" delay={i * 150} />
                            </div>
                            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{f.detail}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="rounded-[22px] bg-[#F0F8F4] p-5 text-[15.5px] leading-relaxed">Dari wawancara, belum terlihat faktor yang menonjol. Penilaian langsung oleh konselor laktasi dapat menemukan penyebab yang tidak terlihat dari jawaban.</p>
                )}
              </Section>
            )}

            {safe && (
              <Section id="pola" title="Pola menyusu & pumping">
                <Rhythm s={s} />
              </Section>
            )}

            {safe && r.needInfo && (
              <Section id="info" title="Informasi yang belum cukup">
                <div className="rounded-[22px] bg-amber-wash p-5 text-[15.5px] leading-relaxed text-[#6B4510]">
                  Beberapa jawaban keamanan masih &quot;tidak yakin&quot;. Karena itu sistem <b>tidak</b> memberikan rekomendasi bahan aktif. Tanyakan dulu ke dokter atau apoteker tentang obat dan alergi Mama, lalu isi ulang.
                </div>
              </Section>
            )}

            {/* 3. REKOMENDASI */}
            {safe && (
              <Section id="langkah" chip="03 Rekomendasi" title="Action plan lengkap" locked={!can("advanced") ? "advanced" : undefined}>
                <ol className="space-y-3">
                  {steps.map((x, i) => (
                    <Step key={x.t} i={i} t={x.t} d={x.d} level={x.level} />
                  ))}
                </ol>
              </Section>
            )}

            {safe && (
              <Section id="booster" title="Bahan aktif ASI booster" locked={!can("basic") ? "basic" : undefined}>
                {r.matched.length ? (
                  <div className="space-y-4">
                    {r.factors.some((f) => f.id === "RULE-010") && (
                      <p className="rounded-2xl bg-sky/60 p-4 text-[14.5px] text-sky-deep">Booster bekerja paling baik bila frekuensi pengosongan sudah cukup. Tetap jalankan action plan di atas.</p>
                    )}
                    {r.matched.map((g) => <Booster key={g.id} g={g} />)}
                  </div>
                ) : (
                  <p className="rounded-[22px] bg-cream p-5 text-[15.5px] leading-relaxed">{r.noMatchReason ?? "Belum ada bahan aktif yang sesuai untuk kondisi Mama."}</p>
                )}
                {r.excluded.length > 0 && (
                  <div className="mt-4 rounded-[22px] border border-coral/25 bg-coral-wash/50 p-5">
                    <p className="flex items-center gap-2 text-[15px] font-medium text-coral-deep"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[12px]">✕</span> Tidak disarankan untuk Mama</p>
                    <ul className="mt-3 space-y-2 text-[15px]">
                      {r.excluded.map((x) => (
                        <li key={x.ingredient.id}><b className="font-medium">{x.ingredient.name}</b> <span className="text-ink-soft">· {x.reason}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
              </Section>
            )}

            {safe && (
              <Section id="produk" title="Produk yang sesuai" locked={!can("basic") ? "basic" : undefined}>
                {r.products.length ? (
                  <>
                    <p className="text-[15px] leading-relaxed text-ink-soft">Produk di bawah ini mengandung bahan aktif yang lolos pengecekan keamanan untuk Mama. Komposisi setiap produk dicek satu per satu, jadi produk dengan bahan serupa belum tentu ikut tampil.</p>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {r.products.map(({ product: p, via }) => <ProductCard key={p.id} p={p} via={via} />)}
                    </div>
                  </>
                ) : (
                  <p className="rounded-[22px] bg-cream p-5 text-[15.5px] leading-relaxed">{r.noMatchReason ?? "Belum ada produk yang sesuai untuk kondisi Mama."}</p>
                )}
                {r.products.length > 0 && r.productsExcluded.length > 0 && (
                  <div className="mt-4 rounded-[22px] border border-coral/25 bg-coral-wash/50 p-5">
                    <p className="text-[15px] font-medium text-coral-deep">Produk yang tidak disarankan untuk Mama</p>
                    <ul className="mt-3 space-y-2 text-[14.5px]">
                      {r.productsExcluded.map(({ product: p, reason }) => (
                        <li key={p.id}><b className="font-medium">{p.brand}, {p.name}</b> <span className="text-ink-soft">· {reason}</span></li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="mt-3 text-[13px] text-ink-soft">Data produk masih contoh untuk demo. Daftar final disusun dan diverifikasi tim forMama. Bacalah label kemasan dan konsultasikan dengan tenaga kesehatan sebelum mengonsumsi.</p>
              </Section>
            )}

            {/* 4. TINDAK LANJUT */}
            <Section id="bantuan" chip={`${safe ? "04" : "03"} Tindak lanjut`} title="Kapan perlu bantuan segera">
              <div className="grid gap-3 md:grid-cols-2">
                {helpSigns().map(([t, l]) => (
                  <div key={t} className="flex items-start gap-3 rounded-2xl border border-ink/[0.08] p-4">
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white ${l === "urgent" ? "bg-alert" : "bg-amber"}`}>!</span>
                    <span className="text-[15px] leading-snug">{t}<span className="block text-[13px] text-ink-soft">{l === "urgent" ? "Segera ke IGD / 112" : "Periksa dalam 24 jam"}</span></span>
                  </div>
                ))}
              </div>
              {REFERRALS.length > 0 && (
                <div className="mt-5">
                  <p className="text-[15px] font-medium">Kontak yang bisa Mama hubungi</p>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {REFERRALS.map((c) => (
                      <div key={c.id} className="rounded-2xl bg-coral-wash/60 p-4 text-[14.5px]">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-[13px] text-ink-soft">{[c.kind, c.hours].filter(Boolean).join(" · ")}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                          {c.phone && <a href={`https://wa.me/${c.phone.replace(/\D/g, "").replace(/^0/, "62")}`} className="font-medium text-coral-deep underline underline-offset-2">{c.phone}</a>}
                          {c.link && <a href={c.link} target="_blank" rel="noreferrer" className="font-medium text-coral-deep underline underline-offset-2">Buka tautan</a>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {safe && (
              <Section id="tujuh" title="Rencana 7 hari" locked={!can("advanced") ? "advanced" : undefined}>
                <Timeline steps={steps} />
              </Section>
            )}

            <Section id="rujukan" title="Pendampingan forMama">
              <div className="grid items-center gap-5 rounded-[26px] bg-coral-wash p-6 md:grid-cols-[1fr_auto] md:p-8">
                <div>
                  <p className="font-sans text-[22px] font-medium leading-snug tracking-[-0.02em]">Konselor laktasi forMama bisa menilai pelekatan, ukuran corong, dan menyusun rencana bersama Mama.</p>
                  <p className="mt-2 text-[15px] text-ink-soft">Di klinik, online, atau home care.</p>
                </div>
                <a href={WA} target="_blank" rel="noreferrer" className="arrow-btn inline-flex h-12 items-center gap-2 justify-self-start rounded-full bg-ink px-6 text-[15.5px] font-medium text-white print:hidden">Konsultasi sekarang</a>
              </div>
            </Section>

            <Section id="kesimpulan" title="Kesimpulan">
              <div className="rounded-[22px] border border-ink/[0.08] p-5 md:p-6">
                <p className="text-[17px] leading-relaxed">
                  {!safe
                    ? "Untuk saat ini, yang terpenting adalah pemeriksaan oleh tenaga kesehatan. Setelah itu Mama bisa kembali dan mengulang Milk Check."
                    : r.factors.length
                      ? `Mulai dari "${steps[0]?.t.toLowerCase()}" minggu ini, pantau perubahannya selama 7 hari, lalu evaluasi kembali.`
                      : "Pertahankan kebiasaan Mama, catat perubahan harian, dan jadwalkan penilaian langsung bila perlu."}
                </p>
                {!sample && <Feedback />}
              </div>

              {!sample && (
                <div className="mt-4 grid gap-3 md:grid-cols-2 print:hidden">
                  {can("advanced") ? (
                    <button onClick={() => window.print()} className="flex items-center gap-4 rounded-[22px] border border-ink/[0.08] p-5 text-left hover:border-ink/25">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-milk"><IconDown /></span>
                      <span><b className="block font-medium">Unduh PDF</b><span className="text-[14px] text-ink-soft">Salinan juga dikirim ke {s.email ?? "email Mama"}</span></span>
                    </button>
                  ) : (
                    safe && (
                      <Link href="/paket" className="flex items-center gap-4 rounded-[22px] bg-ink p-5 text-white">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10"><IconLock light /></span>
                        <span><b className="block font-medium">{tier === "basic" ? "Upgrade +Rp50.000" : "Buka hasil lengkap"}</b><span className="text-[14px] text-white/60">Jawaban Mama dipakai lagi</span></span>
                      </Link>
                    )
                  )}
                  <a href={WA} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-[22px] border border-ink/[0.08] p-5 hover:border-ink/25">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-coral-wash text-coral-deep">✆</span>
                    <span><b className="block font-medium">Tanya tim forMama</b><span className="text-[14px] text-ink-soft">Lewat WhatsApp</span></span>
                  </a>
                </div>
              )}

              <div className="mt-6 space-y-2 text-[13px] leading-relaxed text-ink-soft">
                <p>MilkSense membantu Mama memahami kemungkinan penyebab produksi ASI yang dirasa kurang. Bukan diagnosis, tidak menjanjikan produksi ASI pasti naik, dan tidak memberikan resep obat.</p>
                <p>Dasar hasil: {r.ruleVersion}. Setiap aturan dan referensi dapat ditelusuri tim klinis forMama.</p>
                {!sample && (
                  <p className="print:hidden">
                    Data jawaban Mama bisa dihapus kapan saja.{" "}
                    <button
                      onClick={() => {
                        if (confirm("Hapus semua jawaban dan hasil Mama? Tindakan ini tidak bisa dibatalkan.")) {
                          clearSession();
                          window.location.href = "/";
                        }
                      }}
                      className="font-medium text-ink underline underline-offset-4 hover:text-coral-deep"
                    >
                      Hapus data saya
                    </button>
                  </p>
                )}
                {cv === 0 && <p className="rounded-xl bg-amber-wash px-3 py-2 text-amber print:hidden">Prototype: pertanyaan, aturan, dan data bahan aktif masih contoh. Pengiriman PDF ke email aktif di versi MVP.</p>}
              </div>
            </Section>
          </div>

          {sample && !modal && (
            <div className="sticky bottom-0 z-10 border-t border-ink/[0.08] bg-white/95 print:hidden px-4 py-3 backdrop-blur md:px-10">
              <div className="mx-auto flex max-w-[920px] items-center justify-between gap-3">
                <p className="hidden text-[16px] sm:block">Mau hasil seperti ini untuk Mama?</p>
                <div className="flex w-full gap-2 sm:w-auto">
                  <Link href="/" className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-ink/15 px-5 text-[15px] font-medium sm:flex-none">Tutup</Link>
                  <Link href="/cek" className="arrow-btn inline-flex h-12 flex-[2] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white sm:flex-none">Buat hasil punyaku</Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      {modal && (
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-ink/[0.08] bg-milk/60 px-4 py-3 md:px-6 md:py-4">
          <p className="hidden text-[16px] sm:block">Mau hasil seperti ini untuk Mama?</p>
          <div className="flex w-full gap-2 sm:w-auto">
            <button onClick={onClose} className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-ink/15 bg-white px-5 text-[15px] font-medium sm:flex-none">Tutup</button>
            <Link href="/cek" className="arrow-btn inline-flex h-12 flex-[2] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-white sm:flex-none">Buat hasil punyaku</Link>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- bagian ---------------- */
function Section({ id, chip, title, locked, children }: { id: string; chip?: string; title?: string; locked?: Tier; children: React.ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-6 print:break-inside-avoid print:pt-6 ${id === "inti" ? "pt-0" : "pt-12"}`}>
      {chip && <span className={`mb-4 inline-block rounded-full border px-3.5 py-1 text-[13px] font-medium tracking-[0.06em] ${chip.includes("Rekomendasi") ? "border-coral/50 text-coral-deep" : chip.includes("Tindak") ? "border-[#5E8FC7]/50 text-[#2F5D8C]" : "border-[#3FA58A]/50 text-[#2F7A64]"}`}>{chip.toUpperCase()}</span>}
      {title && <h2 className="mb-5 font-sans text-[28px] font-medium leading-[1.1] tracking-[-0.03em] md:text-[40px]">{title}</h2>}
      {locked ? <Locked need={locked}>{children}</Locked> : children}
    </section>
  );
}

function Locked({ need, children }: { need: Tier; children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[22px]">
      <div className="pointer-events-none max-h-[300px] select-none overflow-hidden opacity-60 blur-[6px]" aria-hidden>{children}</div>
      <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-white/30 to-white/90 p-4">
        <div className="max-w-[360px] rounded-[22px] bg-white p-5 text-center shadow-[0_24px_50px_-24px_rgba(58,51,64,0.45)] ring-1 ring-ink/[0.06]">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-coral-wash"><IconLock /></span>
          <p className="mt-3 text-[16px] font-medium">Tersedia di {tierName(need)}</p>
          <p className="mt-1 text-[14px] text-ink-soft">Jawaban Mama dipakai lagi, cukup tambah pertanyaan singkat.</p>
          <Link href="/paket" className="mt-4 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14.5px] font-medium text-white">Buka bagian ini</Link>
        </div>
      </div>
    </div>
  );
}

function Ring({ value }: { value: number }) {
  const R = 46;
  const C = 2 * Math.PI * R;
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(value), 250);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className="relative mx-auto h-[124px] w-[124px] md:mx-0">
      <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
        <circle cx="55" cy="55" r={R} fill="none" stroke="rgba(58,51,64,0.08)" strokeWidth="10" />
        <circle cx="55" cy="55" r={R} fill="none" stroke="#3FA58A" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.7,.2,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <span>
          <span className="block font-sans text-[30px] font-semibold leading-none tracking-[-0.03em]">{value}%</span>
          <span className="text-[12px] text-ink-soft">lengkap</span>
        </span>
      </div>
    </div>
  );
}

function Journey({ step }: { step: number }) {
  const parts = ["Keamanan", "Penyebab", "Perbaikan", "Evaluasi hari ke-7"];
  return (
    <div className="mt-2">
      <div className="grid grid-cols-4 gap-1.5">
        {parts.map((p, i) => (
          <div key={p}>
            <div className={`h-2 rounded-full ${i < step ? "bg-[#3FA58A]" : i === step ? "bg-[#3FA58A]/45" : "bg-ink/10"}`} />
            <p className={`mt-1.5 text-[12px] leading-tight ${i === step ? "font-medium text-ink" : "text-ink-soft"}`}>{p}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-ink-soft">Mama sekarang di tahap perbaikan. Evaluasi setelah 7 hari menjalankan langkah.</p>
    </div>
  );
}

function Copyable({ label, text }: { label: string; text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="mt-4 rounded-[22px] bg-white/80 p-5 backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-medium">{label}</p>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(text).then(() => {
              setOk(true);
              setTimeout(() => setOk(false), 1800);
            });
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 text-[13.5px] font-medium print:hidden"
        >
          {ok ? "Tersalin ✓" : "Salin"}
        </button>
      </div>
      <p className="mt-2 text-[15.5px] leading-relaxed">{text}</p>
    </div>
  );
}

function Bar({ w, className, delay = 0 }: { w: number; className: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`h-full origin-left rounded-full transition-transform duration-[1300ms] ease-out print:!scale-x-100 ${className}`} style={{ transform: `scaleX(${on ? 1 : 0})`, transitionDelay: `${delay}ms`, width: `${w * 100}%` }} />;
}

/** Frekuensi per 24 jam dibanding anjuran 8–12 kali */
function Rhythm({ s }: { s: Session }) {
  const a = s.answers;
  const rows: { label: string; now: number; text: string }[] = [];
  if (a.dbf_freq) rows.push({ label: "Menyusu langsung", now: { lt8: 6, "8to12": 10, gt12: 12 }[a.dbf_freq as string] ?? 0, text: (QUESTIONS.find((q) => q.id === "dbf_freq")?.options ?? []).find((o) => o.v === a.dbf_freq)?.label ?? "" });
  if (a.pump_freq) rows.push({ label: "Pumping", now: { lt6: 5, "6to7": 7, ge8: 9 }[a.pump_freq as string] ?? 0, text: (QUESTIONS.find((q) => q.id === "pump_freq")?.options ?? []).find((o) => o.v === a.pump_freq)?.label ?? "" });
  if (!rows.length) return <p className="rounded-[22px] bg-cream p-5 text-[15px]">Pola belum bisa ditampilkan karena frekuensi belum diisi.</p>;
  const total = a.method === "combo" ? Math.min(14, rows.reduce((x, y) => x + y.now, 0) * 0.65) : rows[0].now;
  return (
    <div className="rounded-[22px] border border-ink/[0.08] p-5 md:p-6">
      {rows.map((x) => (
        <div key={x.label} className="mb-6 last:mb-0">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[12.5px] tracking-[0.06em] text-ink-soft">{x.label.toUpperCase()} · SEKARANG</p>
            <p className="text-[14px] font-medium">{x.text} / 24 jam</p>
          </div>
          <Slots filled={x.now} />
        </div>
      ))}
      <div className="mt-6 rounded-2xl bg-[#F0F8F4] p-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[12.5px] tracking-[0.06em] text-[#2F7A64]">DISARANKAN</p>
          <p className="text-[14px] font-medium text-[#2F7A64]">8–12 kali / 24 jam</p>
        </div>
        <Slots filled={10} target />
      </div>
      <p className="mt-4 text-[14.5px] leading-relaxed text-ink-soft">
        {total >= 8 ? "Frekuensi Mama sudah berada di rentang anjuran." : `Perkiraan Mama sekitar ${Math.round(total)} kali per hari. Menambah ${Math.max(1, 8 - Math.round(total))}–${Math.max(2, 10 - Math.round(total))} sesi adalah langkah paling berdampak.`}
      </p>
    </div>
  );
}
function Slots({ filled, target = false }: { filled: number; target?: boolean }) {
  return (
    <div className="mt-3 grid grid-cols-12 gap-1.5">
      {Array.from({ length: 12 }, (_, i) => {
        const on = i < filled;
        const band = i >= 7;
        return (
          <span key={i} className={`h-8 rounded-lg transition-colors md:h-10 ${on ? (target ? "bg-[#3FA58A]" : filled < 8 ? "bg-coral" : "bg-[#3FA58A]") : band ? "bg-[#3FA58A]/12 ring-1 ring-inset ring-[#3FA58A]/30" : "bg-ink/[0.06]"}`} style={{ opacity: on ? 0.55 + (i / 12) * 0.45 : 1 }} />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => (
        <span key={`l${i}`} className="text-center text-[11.5px] text-ink-soft">{[0, 7, 11].includes(i) ? i + 1 : ""}</span>
      ))}
    </div>
  );
}

function Step({ i, t, d, level }: { i: number; t: string; d: string; level: string }) {
  const [done, setDone] = useState(false);
  return (
    <li className={`flex gap-4 rounded-[20px] border p-4 transition md:p-5 ${done ? "border-[#3FA58A]/40 bg-[#F0F8F4]" : "border-ink/[0.08]"}`}>
      <button onClick={() => setDone((v) => !v)} aria-pressed={done} aria-label={done ? "Tandai belum" : "Tandai selesai"} className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 text-[12px] text-white transition ${done ? "border-[#3FA58A] bg-[#3FA58A]" : "border-ink/25"}`}>{done ? "✓" : ""}</button>
      <div className="flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className={`text-[16px] font-medium ${done ? "text-ink-soft line-through decoration-[#3FA58A]" : ""}`}><span className="mr-2 text-coral">{i + 1}.</span>{t}</p>
          <span className={`text-[12.5px] ${level === "Mudah" ? "text-[#2F7A64]" : "text-amber"}`}>{level}</span>
        </div>
        <p className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">{d}</p>
      </div>
    </li>
  );
}

function Booster({ g }: { g: Ingredient }) {
  const lv = EVIDENCE[g.evidence.toLowerCase()] ?? 1;
  return (
    <article className="rounded-[22px] border border-ink/[0.08] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-sans text-[22px] font-medium tracking-[-0.02em]">{g.name}</h3>
          <p className="text-[13.5px] italic text-ink-soft">{g.synonyms.join(", ")}</p>
        </div>
        <div className="min-w-[180px]">
          <p className="text-[12px] tracking-[0.06em] text-ink-soft">TINGKAT BUKTI</p>
          <div className="mt-1.5 grid grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((n) => <span key={n} className={`h-2 rounded-full ${n <= lv ? "bg-[#3FA58A]" : "bg-ink/10"}`} />)}
          </div>
          <p className="mt-1 text-[13px] font-medium capitalize text-[#2F7A64]">{g.evidence}</p>
        </div>
      </div>
      {g.summary && <p className="mt-4 text-[15.5px] leading-relaxed">{g.summary}</p>}
      {(g.pros.length > 0 || g.cons.length > 0) && <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-[#F0F8F4] p-4">
          <p className="text-[14px] font-medium text-[#2F7A64]">✓ Pertimbangan</p>
          <ul className="mt-2 space-y-1 text-[14.5px]">{g.pros.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="rounded-2xl bg-coral-wash/60 p-4">
          <p className="text-[14px] font-medium text-coral-deep">✕ Keterbatasan</p>
          <ul className="mt-2 space-y-1 text-[14.5px]">{g.cons.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>}
      {g.sideEffects.length > 0 && <p className="mt-4 text-[14.5px]"><b className="font-medium">Efek samping yang mungkin:</b> <span className="text-ink-soft">{g.sideEffects.join(", ")}</span></p>}
      {g.interactions && <p className="mt-2 text-[14.5px]"><b className="font-medium">Interaksi dengan obat:</b> <span className="text-ink-soft">{g.interactions}</span></p>}
      {g.stopWhen && <p className="mt-3 rounded-xl bg-amber-wash px-4 py-3 text-[14.5px] text-amber">{g.stopWhen}</p>}
      {g.refs.length > 0 && <p className="mt-3 text-[12.5px] text-ink-soft">Referensi: {g.refs.join(", ")}</p>}
    </article>
  );
}

function Timeline({ steps }: { steps: { t: string }[] }) {
  const items = [
    ["Hari 1", steps[0]?.t ?? "Mulai catat sesi menyusu atau pumping"],
    ["Hari 2–3", steps[1]?.t ?? "Catat popok basah si kecil setiap hari"],
    ["Hari 4–6", steps[2]?.t ?? "Pertahankan jadwal dan catat perubahan"],
    ["Hari 7", "Evaluasi: isi ulang MilkSense atau konsultasi dengan konselor forMama"],
  ];
  return (
    <ol className="relative space-y-4 pl-8 before:absolute before:bottom-4 before:left-[13px] before:top-4 before:w-[2px] before:bg-ink/10">
      {items.map(([d, t], i) => (
        <li key={d} className="relative">
          <span className={`absolute -left-8 top-3 grid h-7 w-7 place-items-center rounded-full text-[11px] font-medium ${i === 3 ? "bg-[#5E8FC7] text-white" : "bg-white text-ink ring-2 ring-[#3FA58A]"}`}>{i + 1}</span>
          <div className="rounded-[18px] border border-ink/[0.08] p-4">
            <p className="text-[12.5px] tracking-[0.06em] text-ink-soft">{d.toUpperCase()}</p>
            <p className="mt-1 text-[15.5px]">{t}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Feedback() {
  const [n, setN] = useState(0);
  return (
    <div className="mt-6 border-t border-ink/[0.07] pt-5 print:hidden">
      <p className="text-[15px]">Seberapa jelas hasil ini untuk Mama?</p>
      <div className="mt-3 flex gap-2">
        {[1, 2, 3, 4, 5].map((k) => (
          <button key={k} onClick={() => setN(k)} aria-label={`${k} dari 5`} className={`h-11 w-11 rounded-full border text-[15px] transition ${k <= n ? "border-coral bg-coral text-white" : "border-ink/15 hover:border-ink/40"}`}>{k}</button>
        ))}
      </div>
      {n > 0 && <p className="mt-2 text-[14px] text-ink-soft">Terima kasih, masukan Mama membantu kami.</p>}
    </div>
  );
}

function PrintHead({ s, date }: { s: Session; date: string }) {
  return (
    <div className="mb-8 hidden items-end justify-between border-b border-ink/15 pb-4 print:flex">
      <div>
        <p className="font-serif text-[22px] font-semibold">MilkSense <span className="text-[13px] font-normal">by forMama</span></p>
        <p className="text-[12px] text-ink-soft">Laporan {tierName(s.tier)} · {date}</p>
      </div>
      <p className="text-[12px] text-ink-soft">{s.email}</p>
    </div>
  );
}

function useFacts(s: Session) {
  return useMemo(() => {
    const label = (id: string) => {
      const q = QUESTIONS.find((x) => x.id === id);
      const v = s.answers[id];
      return q && typeof v === "string" ? q.options.find((o) => o.v === v)?.label : undefined;
    };
    const list = activeQuestions(s.tier, s.answers);
    const done = list.filter((q) => s.answers[q.id] !== undefined).length;
    const all = activeQuestions("advanced", s.answers).length;
    const mq = list.find((q) => (q.id === "method" || q.id.startsWith("method_")) && typeof s.answers[q.id] === "string");
    return {
      method: (mq ? label(mq.id) : undefined)?.replace(/ \(.*\)/, ""),
      age: label("baby_age"),
      completeness: Math.round((done / Math.max(1, all)) * 100),
    };
  }, [s]);
}

function IconLock({ light = false }: { light?: boolean }) {
  return <svg viewBox="0 0 20 20" className={`h-4 w-4 shrink-0 ${light ? "text-white/80" : "text-coral-deep"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>;
}
function IconDown() {
  return (
    <svg viewBox="0 0 20 20" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 2.8v9.4M6.2 8.6 10 12.4l3.8-3.8" />
      <path d="M3.5 12.5v1.8a2.2 2.2 0 0 0 2.2 2.2h8.6a2.2 2.2 0 0 0 2.2-2.2v-1.8" />
    </svg>
  );
}
function IconShare() {
  return (
    <svg viewBox="0 0 20 20" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 12.2V2.8M6.6 6 10 2.6 13.4 6" />
      <path d="M6.5 9H5.7a2.2 2.2 0 0 0-2.2 2.2v3.1a2.2 2.2 0 0 0 2.2 2.2h8.6a2.2 2.2 0 0 0 2.2-2.2v-3.1A2.2 2.2 0 0 0 14.3 9h-.8" />
    </svg>
  );
}
function ShareBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        const data = { title: "Hasil MilkSense", text, url: "https://milksense.id" };
        try {
          if (navigator.share) await navigator.share(data);
          else {
            await navigator.clipboard.writeText(`${text}\nhttps://milksense.id`);
            setOk(true);
            setTimeout(() => setOk(false), 1800);
          }
        } catch {
          /* dibatalkan */
        }
      }}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 text-[14.5px] font-medium transition hover:border-ink/40 sm:px-4"
    >
      <IconShare /> <span className="hidden sm:inline">{ok ? "Tersalin" : "Bagikan"}</span>
    </button>
  );
}

function ProductCard({ p, via }: { p: Product; via: string[] }) {
  return (
    <article className="flex flex-col rounded-[22px] border border-ink/[0.08] bg-white/70 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] text-ink-soft">{p.brand}</p>
          <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{p.name}</h3>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${p.verified ? "bg-coral-wash text-coral-deep" : "bg-ink/[0.06] text-ink-soft"}`}>{p.verified ? "Diverifikasi forMama" : "Menunggu verifikasi"}</span>
      </div>
      <p className="mt-3 text-[14px]"><span className="text-ink-soft">Cocok karena mengandung</span> <b className="font-medium">{via.join(" dan ").toLowerCase()}</b></p>
      <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-1.5 text-[13.5px]">
        <dt className="text-ink-soft">Bentuk</dt><dd>{p.form}</dd>
        <dt className="text-ink-soft">Per sajian</dt><dd>{p.composition.map((c) => c.amount).filter(Boolean).join(" + ") || "-"}</dd>
        {p.howTo && <><dt className="text-ink-soft">Aturan pakai</dt><dd>{p.howTo}</dd></>}
        {(p.reg || p.origin) && <><dt className="text-ink-soft">Izin edar</dt><dd>{[p.reg, p.origin].filter(Boolean).join(" · ")}</dd></>}
      </dl>
      {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="mt-4 self-start text-[14px] font-medium text-coral-deep underline underline-offset-2">Lihat produk</a>}
    </article>
  );
}

/** tanda bahaya dari konten aktif (opsi pertanyaan cek keamanan), dengan cadangan bawaan */
function helpSigns(): [string, string][] {
  const fromBank = QUESTIONS.filter((q) => q.module === "safety")
    .flatMap((q) => q.options.filter((o) => o.flag === "urgent" || o.flag === "soon").map((o) => [o.label, o.flag!] as [string, string]))
    .sort((a, b) => (a[1] === "urgent" ? 0 : 1) - (b[1] === "urgent" ? 0 : 1))
    .slice(0, 6);
  return fromBank.length
    ? fromBank
    : [
        ["Si kecil sangat lemas atau sulit dibangunkan", "urgent"],
        ["Popok basah kurang dari 6 kali sehari", "soon"],
        ["Mama demam, payudara merah dan sangat nyeri", "soon"],
        ["Mama merasa sangat sedih atau cemas berkepanjangan", "soon"],
      ];
}
