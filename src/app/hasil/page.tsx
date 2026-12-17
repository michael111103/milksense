"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Disclaimer, Drop, Logo, PrototypeNote } from "@/components/brand";
import { QUESTIONS } from "@/lib/bank";
import { evaluate, type Result } from "@/lib/engine";
import { clearSession, loadSession, paidTier, type Session } from "@/lib/store";
import { triage } from "@/lib/engine";
import { tierName } from "@/lib/tiers";

/** Langkah action plan per faktor (template klinis contoh, dipakai juga sebagai fallback bila AI gagal). */
const PLAN: Record<string, string> = {
  "RULE-010": "Tambah frekuensi menyusu atau pumping menjadi 8–12 kali dalam 24 jam, termasuk satu sesi di malam hari.",
  "RULE-011": "Minta konselor laktasi menilai pelekatan secara langsung. Nyeri berkepanjangan bukan hal yang harus ditahan.",
  "RULE-012": "Pantau popok basah dan berat badan si kecil, lalu jadwalkan penilaian sesi menyusu dengan konselor laktasi.",
  "RULE-013": "Ukur diameter puting dan sesuaikan ukuran corong pompa. Pumping seharusnya tidak terasa sakit.",
  "RULE-014": "Bila memungkinkan, gunakan pompa elektrik double untuk sebagian besar sesi.",
  "RULE-015": "Diskusikan dengan dokter tentang obat yang sedang diminum. Jangan menghentikan obat resep sendiri.",
  "RULE-016": "Konsultasikan kondisi hormonal/medis Mama dengan dokter untuk evaluasi lebih lanjut.",
  "RULE-017": "Jadwalkan evaluasi langsung dengan konselor laktasi untuk menyusun rencana yang realistis.",
};

export default function Hasil() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [r, setR] = useState<Result | null>(null);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    const cur = loadSession();
    if (!cur?.consent) return router.replace("/cek");
    // hasil hanya dibuka sampai paket yang sudah dibayar; arahan tanda bahaya selalu terbuka
    if (triage(cur.answers).level === "ok" && !cur.email) return router.replace("/cek");
    const t = paidTier(cur);
    setS({ ...cur, tier: t });
    setR(evaluate(cur.answers, t));
  }, [router]);

  if (!s || !r) return <div className="min-h-[100svh]" />;
  const safe = r.triage.level === "ok";
  const method = QUESTIONS.find((q) => q.id === "method")!.options.find((o) => o.v === s.answers.method)?.label;
  const advanced = s.tier === "advanced";

  return (
    <main className="mx-auto max-w-[760px] px-5 pb-16 pt-5">
      <div className="no-print flex items-center justify-between">
        <Logo small />
        <span className="chip bg-cream text-ink-soft">{tierName(s.tier)}</span>
      </div>

      <header className="rise mt-8">
        <p className="text-[14px] text-ink-soft">
          Hasil MilkSense · {new Date(s.updatedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
          {method ? ` · ${method}` : ""}
        </p>
        <h1 className="mt-2 text-[32px] leading-[1.15] md:text-[40px]">
          {safe ? (r.factors.length ? "Ini yang paling mungkin berpengaruh pada produksi ASI Mama" : "Dari jawaban Mama, belum terlihat faktor yang menonjol") : "Utamakan pemeriksaan tenaga kesehatan dulu"}
        </h1>
      </header>

      {/* SAFETY */}
      {!safe && (
        <section className={`mt-6 rounded-[22px] p-6 ${r.triage.level === "urgent" ? "bg-alert-wash" : "bg-amber-wash"}`}>
          <h2 className={`text-[22px] ${r.triage.level === "urgent" ? "text-alert" : "text-amber"}`}>
            {r.triage.level === "urgent" ? "Segera cari pertolongan medis" : "Periksakan ke tenaga kesehatan dalam 24 jam"}
          </h2>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {r.triage.reasons.map((x) => (
              <li key={x}>• {x}</li>
            ))}
          </ul>
          <a href="tel:112" className="btn-primary no-print mt-5">Telepon 112</a>
        </section>
      )}

      {/* FAKTOR */}
      {safe && (
        <section className="mt-8">
          <h2 className="text-[24px]">Kemungkinan faktor yang berkontribusi</h2>
          {r.factors.length ? (
            <ol className="mt-4 space-y-3">
              {r.factors.map((f, i) => (
                <li key={f.id} className="card flex gap-4 p-5">
                  <Drop className="mt-1 h-7 w-6 shrink-0" level={Math.max(0.2, 1 - i * 0.22)} />
                  <div>
                    <h3 className="text-[19px] leading-snug">{f.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{f.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">Kebiasaan menyusu atau pumping Mama sudah sesuai dengan yang umumnya dianjurkan. Bila ASI tetap terasa kurang, penilaian langsung oleh konselor laktasi dapat membantu menemukan penyebab yang tidak terlihat dari wawancara.</p>
          )}
          {s.tier === "free" && (
            <p className="mt-4 rounded-2xl bg-sky/60 p-4 text-[14.5px] text-sky-deep">Ini hasil screening awal. Penilaian pelekatan, ukuran corong, obat, dan riwayat Mama ada di paket berbayar.</p>
          )}
        </section>
      )}

      {/* ACTION PLAN */}
      {safe && r.factors.length > 0 && (
        <section className="mt-10">
          <h2 className="text-[24px]">Langkah yang bisa Mama mulai</h2>
          <ol className="mt-4 space-y-3">
            {r.factors.filter((f) => PLAN[f.id]).map((f, i) => (
              <li key={f.id} className="flex gap-4">
                <span className="font-serif text-[26px] leading-none text-coral">{i + 1}</span>
                <p className="text-[15.5px] leading-relaxed">{PLAN[f.id]}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* BOOSTER MATCHING */}
      {safe && (
        <section className="mt-10">
          <h2 className="text-[24px]">Bahan aktif ASI booster</h2>
          {r.matched.length > 0 ? (
            <>
              <p className="mt-2 text-[15px] text-ink-soft">
                {r.factors.some((f) => f.id === "RULE-010") ? "Booster bekerja paling baik bila frekuensi pengosongan payudara sudah cukup, jadi tetap jalankan langkah di atas. " : ""}
                Berikut bahan aktif yang tidak bertentangan dengan kondisi Mama:
              </p>
              <div className="mt-4 space-y-4">
                {r.matched.map((g) => (
                  <article key={g.id} className="card p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[21px]">{g.name}</h3>
                      <span className="chip bg-sage/60 text-sage-deep">Bukti {g.evidence}</span>
                    </div>
                    <p className="text-[13.5px] italic text-ink-soft">{g.synonyms.join(", ")}</p>
                    <p className="mt-3 text-[15px] leading-relaxed">{g.summary}</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[14px] font-medium">Pertimbangan</p>
                        <ul className="mt-1 space-y-1 text-[14.5px] text-ink-soft">{g.pros.map((x) => <li key={x}>+ {x}</li>)}</ul>
                      </div>
                      <div>
                        <p className="text-[14px] font-medium">Keterbatasan</p>
                        <ul className="mt-1 space-y-1 text-[14.5px] text-ink-soft">{g.cons.map((x) => <li key={x}>– {x}</li>)}</ul>
                      </div>
                    </div>
                    <p className="mt-4 text-[14px]"><span className="font-medium">Efek samping yang mungkin:</span> <span className="text-ink-soft">{g.sideEffects.join(", ")}</span></p>
                    <p className="mt-2 rounded-xl bg-amber-wash px-3 py-2 text-[14px] text-amber">{g.stopWhen}</p>
                    <div className="mt-4 rounded-xl border border-dashed border-ink/20 p-3 text-[14px] text-ink-soft">
                      Produk yang mengandung bahan ini akan ditampilkan di sini, lengkap dengan status BPOM atau izin negara asalnya.
                    </div>
                    <p className="mt-3 text-[12.5px] text-ink-soft">Referensi: {g.refs.join(", ")}</p>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-3 rounded-2xl bg-cream p-4 text-[15px] leading-relaxed">{r.noMatchReason}</p>
          )}
          {r.excluded.length > 0 && (
            <div className="mt-4 rounded-2xl border border-ink/10 p-4">
              <p className="text-[14.5px] font-medium">Tidak disarankan untuk Mama</p>
              <ul className="mt-2 space-y-1 text-[14.5px] text-ink-soft">
                {r.excluded.map((x) => (
                  <li key={x.ingredient.id}><span className="text-ink">{x.ingredient.name}</span>: {x.reason}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* RUJUKAN */}
      <section className="mt-10 rounded-[22px] bg-coral-wash p-6">
        <h2 className="text-[22px]">Butuh pendampingan langsung?</h2>
        <p className="mt-2 text-[15px] leading-relaxed">Konselor laktasi forMama dapat membantu menilai pelekatan, ukuran corong, dan menyusun rencana bersama Mama, di klinik, online, atau home care.</p>
        <a href={"https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya sudah mengisi MilkSense dan ingin konsultasi.")} target="_blank" rel="noreferrer" className="btn-primary no-print mt-4">Konsultasi dengan forMama</a>
      </section>

      {/* UPSELL / PDF */}
      <section className="no-print mt-8 grid gap-3 sm:grid-cols-2">
        {s.tier !== "advanced" && safe && (
          <Link href="/paket" className="card block p-5 hover:border-coral">
            <p className="text-[14px] text-ink-soft">{s.tier === "basic" ? "Upgrade +Rp50.000" : "Lanjut lebih dalam"}</p>
            <p className="mt-1 font-serif text-[20px]">{s.tier === "basic" ? "Milk Supply Insight" : "Booster Match & Milk Supply Insight"}</p>
            <p className="mt-1 text-[14px] text-ink-soft">Jawaban Mama sebelumnya dipakai lagi.</p>
          </Link>
        )}
        {advanced && (
          <button onClick={() => window.print()} className="card block p-5 text-left hover:border-coral">
            <p className="text-[14px] text-ink-soft">Laporan</p>
            <p className="mt-1 font-serif text-[20px]">Unduh PDF</p>
            <p className="mt-1 text-[14px] text-ink-soft">Bisa dibawa saat konsultasi.</p>
          </button>
        )}
      </section>

      {/* FEEDBACK */}
      <section className="no-print mt-10 text-center">
        <p className="text-[15.5px]">Seberapa jelas hasil ini untuk Mama?</p>
        <div className="mt-3 flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)} aria-label={`${n} dari 5`} className={`h-11 w-11 rounded-full border text-[16px] ${n <= rating ? "border-coral bg-coral text-white" : "border-ink/15 bg-white"}`}>{n}</button>
          ))}
        </div>
        {rating > 0 && <p className="mt-2 text-[14px] text-ink-soft">Terima kasih, masukan Mama membantu kami.</p>}
      </section>

      <footer className="mt-12 space-y-4 border-t border-ink/10 pt-6">
        <Disclaimer />
        <p className="text-[12.5px] text-ink-soft">Dasar hasil: {r.ruleVersion}. Setiap aturan dan referensi dapat ditelusuri oleh tim klinis forMama.</p>
        <PrototypeNote className="no-print" />
        <div className="no-print flex flex-wrap gap-4 text-[14px]">
          <button onClick={() => { clearSession(); router.push("/cek"); }} className="text-ink-soft underline hover:text-ink">Mulai ulang</button>
          <button onClick={() => { if (confirm("Hapus semua jawaban Mama dari perangkat ini?")) { clearSession(); router.push("/"); } }} className="text-alert underline">Hapus data saya</button>
        </div>
      </footer>
    </main>
  );
}
