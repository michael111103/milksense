"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Drop, Logo, PrototypeNote } from "@/components/brand";
import { activeQuestions, MODULE_LABEL, type Answers, type Question } from "@/lib/bank";
import { triage } from "@/lib/engine";
import { emptySession, loadSession, saveSession, type Session } from "@/lib/store";
import { tierName } from "@/lib/tiers";

export function Flow() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [resumed, setResumed] = useState(false);

  useEffect(() => {
    const old = loadSession();
    if (old && (old.consent || Object.keys(old.answers).length)) {
      setS({ ...old, step: -1 });
      setResumed(Object.keys(old.answers).length > 0);
    } else setS(emptySession());
  }, []);

  const list = useMemo(() => (s ? activeQuestions(s.tier, s.answers) : []), [s]);
  // step < 0 = lanjut ke pertanyaan pertama yang belum dijawab (save/resume & setelah upgrade,
  // jawaban lama dipakai lagi); step >= 0 = posisi saat Mama menekan "Kembali"
  const firstOpen = s ? list.findIndex((x) => s.answers[x.id] === undefined) : 0;
  const idx = !s ? 0 : s.step >= 0 ? Math.min(s.step, list.length) : firstOpen < 0 ? list.length : firstOpen;
  const q: Question | undefined = list[idx];

  function update(next: Session) {
    setS(next);
    saveSession(next);
  }

  // selesai menjawab semua pertanyaan untuk paket ini
  useEffect(() => {
    if (!s || !s.consent || q) return;
    router.replace(s.tier === "free" ? "/paket" : "/hasil");
  }, [s, q, router]);

  if (!s) return <div className="min-h-[100svh]" />;

  if (!s.consent) return <Consent onAgree={() => update({ ...s, consent: true })} />;
  if (!q) return <div className="min-h-[100svh]" />;

  const t = triage(s.answers);
  const safetyDone = s.answers.rf_baby && s.answers.rf_mother;
  if (safetyDone && t.level !== "ok") return <SafetyStop level={t.level} reasons={t.reasons} />;

  const progress = (idx + 1) / list.length;

  return (
    <main className="mx-auto flex min-h-[100svh] max-w-app flex-col px-5 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <Logo small />
        <span className="text-[13px] text-ink-soft">{tierName(s.tier)}</span>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Drop className="h-8 w-7" level={Math.max(0.08, progress)} />
        <div className="flex-1">
          <p className="text-[13.5px] text-ink-soft">{MODULE_LABEL[q.module]}</p>
          <div className="mt-1.5 h-1.5 rounded-full bg-cream">
            <div className="h-full rounded-full bg-coral transition-all duration-500" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <span className="text-[13px] tabular-nums text-ink-soft">{idx + 1}/{list.length}</span>
      </div>

      {resumed && idx > 0 && (
        <p className="mt-4 rounded-2xl bg-sky/60 px-4 py-2.5 text-[14px] text-sky-deep">Melanjutkan jawaban Mama sebelumnya.</p>
      )}

      <QuestionCard
        key={q.id}
        q={q}
        value={s.answers[q.id]}
        onAnswer={(v) => {
          const answers: Answers = { ...s.answers, [q.id]: v };
          setResumed(false);
          update({ ...s, answers, step: -1 });
        }}
      />

      <div className="mt-auto flex items-center justify-between pt-8">
        <button
          onClick={() => update({ ...s, step: Math.max(0, idx - 1) })}
          className={`text-[15px] text-ink-soft hover:text-ink ${idx === 0 ? "invisible" : ""}`}
        >
          ← Kembali
        </button>
        <span className="text-[13px] text-ink-soft">Tersimpan otomatis</span>
      </div>
    </main>
  );
}

function QuestionCard({ q, value, onAnswer }: { q: Question; value?: string | string[]; onAnswer: (v: string | string[]) => void }) {
  const [multi, setMulti] = useState<string[]>(Array.isArray(value) ? value : []);
  const toggle = (v: string) =>
    setMulti((cur) => (v === "none" ? (cur.includes("none") ? [] : ["none"]) : cur.includes(v) ? cur.filter((x) => x !== v) : [...cur.filter((x) => x !== "none"), v]));

  return (
    <section className="rise mt-8">
      <h1 className="text-[28px] leading-[1.2] md:text-[32px]">{q.prompt}</h1>
      {q.help && <p className="mt-2 text-[15px] text-ink-soft">{q.help}</p>}
      <div className="mt-7 grid gap-3">
        {q.options.map((o) => {
          const on = q.type === "multi" ? multi.includes(o.v) : value === o.v;
          return (
            <button
              key={o.v}
              type="button"
              data-opt={o.v}
              aria-pressed={on}
              onClick={() => (q.type === "multi" ? toggle(o.v) : onAnswer(o.v))}
              className={`flex min-h-[56px] items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[16px] leading-snug transition ${
                on ? "border-coral bg-coral-wash" : "border-ink/12 bg-white hover:border-coral/60"
              }`}
            >
              <span className={`grid h-5 w-5 shrink-0 place-items-center border-2 ${q.type === "multi" ? "rounded-md" : "rounded-full"} ${on ? "border-coral bg-coral" : "border-ink/25"}`}>
                {on && <span className={`bg-white ${q.type === "multi" ? "h-2 w-2 rounded-sm" : "h-2 w-2 rounded-full"}`} />}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>
      {q.type === "multi" && (
        <button disabled={!multi.length} onClick={() => onAnswer(multi)} className="btn-primary mt-6 w-full">
          Lanjut
        </button>
      )}
    </section>
  );
}

function Consent({ onAgree }: { onAgree: () => void }) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-app flex-col px-5 pb-8 pt-5">
      <Logo small />
      <section className="rise mt-10">
        <h1 className="text-[30px] leading-[1.15]">Sebelum mulai, ada dua hal penting</h1>
        <div className="mt-6 space-y-4 text-[15.5px] leading-relaxed text-ink-soft">
          <p>MilkSense membantu Mama memahami kemungkinan penyebab ASI terasa kurang. Hasilnya bukan diagnosis, tidak menjanjikan produksi ASI pasti naik, dan tidak memberikan resep obat.</p>
          <p>Jawaban Mama tentang Mama dan si kecil termasuk data sensitif. Data hanya dipakai untuk menyusun hasil, tidak dibagikan untuk iklan, dan bisa Mama hapus kapan saja.</p>
        </div>
        <div className="mt-8 grid gap-3">
          {[
            [a, setA, "Saya mengerti MilkSense bukan pengganti konsultasi tenaga kesehatan."],
            [b, setB, "Saya setuju data jawaban saya dipakai untuk menyusun hasil."],
          ].map(([on, set, label]) => (
            <button
              key={label as string}
              type="button"
              aria-pressed={on as boolean}
              onClick={() => (set as (v: boolean) => void)(!(on as boolean))}
              className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15.5px] leading-snug ${on ? "border-coral bg-coral-wash" : "border-ink/12 bg-white"}`}
            >
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${on ? "border-coral bg-coral text-white" : "border-ink/25"}`}>{on ? "✓" : ""}</span>
              {label as string}
            </button>
          ))}
        </div>
        <button disabled={!(a && b)} onClick={onAgree} className="btn-primary mt-8 w-full">
          Mulai
        </button>
        <PrototypeNote className="mt-6" />
      </section>
    </main>
  );
}

function SafetyStop({ level, reasons }: { level: "urgent" | "soon"; reasons: string[] }) {
  const urgent = level === "urgent";
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-app flex-col px-5 pb-8 pt-5">
      <Logo small />
      <section className={`rise mt-8 rounded-[22px] p-6 ${urgent ? "bg-alert-wash" : "bg-amber-wash"}`}>
        <h1 className={`text-[28px] leading-[1.2] ${urgent ? "text-alert" : "text-amber"}`}>
          {urgent ? "Segera cari pertolongan medis sekarang" : "Sebaiknya diperiksa tenaga kesehatan hari ini"}
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed">
          {urgent
            ? "Kondisi yang Mama pilih perlu ditangani tenaga kesehatan secepatnya. Datangi IGD atau fasilitas kesehatan terdekat, atau hubungi layanan darurat 112."
            : "Kondisi yang Mama pilih sebaiknya diperiksa dokter, bidan, atau konselor laktasi dalam 24 jam, sebelum mencoba ASI booster."}
        </p>
        <ul className="mt-4 space-y-1.5 text-[15px]">
          {reasons.map((r) => (
            <li key={r} className="flex gap-2">
              <span className={`mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full ${urgent ? "bg-alert" : "bg-amber"}`} />
              {r}
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-[15px] leading-relaxed text-ink-soft">
        Demi keamanan, rekomendasi ASI booster tidak kami lanjutkan untuk saat ini. Setelah diperiksa, Mama bisa kembali dan mengulang Milk Check.
      </p>
      <div className="mt-6 grid gap-3">
        <a href="tel:112" className="btn-primary">Telepon 112</a>
        <a href={"https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya butuh bantuan setelah mengisi MilkSense.")} target="_blank" rel="noreferrer" className="btn-ghost">
          Hubungi tim forMama
        </a>
        <Link href="/hasil" className="btn-ghost">Lihat ringkasan</Link>
      </div>
    </main>
  );
}
