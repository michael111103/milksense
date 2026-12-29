"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { PrototypeNote } from "@/components/PrototypeNote";
import { activeQuestions, moduleLabel, type Answers, type Question } from "@/lib/bank";
import { isEmail, suggestEmail } from "@/lib/email";
import { triage } from "@/lib/engine";
import { clearSession, emptySession, loadSession, saveSession, type Session } from "@/lib/store";
import { rupiah, tierName, TIERS } from "@/lib/tiers";

type Card = { kind: "q"; q: Question } | { kind: "email" } | { kind: "review" };

export function Flow() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [resumed, setResumed] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const old = loadSession();
    if (old && (old.consent || Object.keys(old.answers).length)) {
      setS({ ...old, step: -1 });
      setResumed(Object.keys(old.answers).length > 0);
    } else setS(emptySession());
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const list = useMemo(() => (s ? activeQuestions(s.tier, s.answers) : []), [s]);
  // Kartu: pertanyaan paket → email → cek terakhir. Email & review baru muncul setelah Mama memilih paket.
  const cards: Card[] = useMemo(() => {
    const c: Card[] = [];
    // email ditanyakan setelah pertanyaan gratis terakhir (akhir cek keamanan), apa pun isi kuesionernya
    const lastFree = list.reduce((at, q, i) => (q.tier === "free" ? i : at), -1);
    list.forEach((q, i) => {
      c.push({ kind: "q", q });
      if (i === lastFree) c.push({ kind: "email" });
    });
    if (lastFree < 0 && s?.planChosen) c.push({ kind: "email" });
    if (s?.planChosen) c.push({ kind: "review" });
    return c;
  }, [list, s?.planChosen]);

  const isDone = (c: Card) => (!s ? false : c.kind === "q" ? s.answers[c.q.id] !== undefined : c.kind === "email" ? isEmail(s.email ?? "") : false);
  // step < 0 = kartu pertama yang belum selesai (save/resume & setelah upgrade); step >= 0 = Mama berpindah sendiri
  const firstOpen = cards.findIndex((c) => !isDone(c));
  const idx = !s ? 0 : s.step >= 0 ? Math.min(s.step, cards.length) : firstOpen < 0 ? cards.length : firstOpen;
  const card = cards[idx];

  function update(next: Session) {
    setS(next);
    saveSession(next);
  }

  // pertanyaan gratis selesai → pilih paket
  useEffect(() => {
    if (!s || !s.consent || card) return;
    router.replace("/paket");
  }, [s, card, router]);

  if (!s) return <div className="min-h-[100svh]" />;
  if (!s.consent) return <Consent onAgree={() => update({ ...s, consent: true })} />;
  if (!card) return <div className="min-h-[100svh]" />;

  const t = triage(s.answers);
  if (t.level !== "ok")
    return (
      <SafetyStop
        level={t.level}
        reasons={t.reasons}
        advice={t.advice}
        onEdit={() => {
          const answers = { ...s.answers };
          for (const id of t.qids) delete answers[id];
          update({ ...s, answers, step: -1 });
        }}
        onReset={() => {
          if (confirm("Mulai ulang dari awal? Semua jawaban akan dihapus.")) {
            clearSession();
            setS({ ...emptySession(), consent: true });
          }
        }}
      />
    );

  const go = (i: number) => update({ ...s, step: i });
  const label = card.kind === "q" ? moduleLabel(card.q.module) : card.kind === "email" ? "Kirim hasil" : "Cek terakhir";

  return (
    <main className="mx-auto flex min-h-[100svh] max-w-[720px] flex-col px-5 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <Logo small />
        <button
          onClick={() => {
            if (confirm("Mulai ulang dari awal? Semua jawaban akan dihapus.")) {
              clearSession();
              setS({ ...emptySession(), consent: true });
            }
          }}
          className="text-[14px] font-medium text-ink-soft hover:text-ink"
        >
          Reset ulang
        </button>
      </div>

      <Dots cards={cards} idx={idx} isDone={isDone} onPick={go} />

      {resumed && idx > 0 && card.kind === "q" && (
        <p className="mt-5 rounded-2xl bg-sky/60 px-4 py-2.5 text-[14px] text-sky-deep">Melanjutkan jawaban Mama sebelumnya.</p>
      )}

      <p className="mt-8 flex items-center gap-3 text-[14.5px] font-medium">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#DCEFE6] text-[14px] text-[#2F6A49]">
          {card.kind === "email" ? "@" : card.kind === "review" ? <Shield /> : idx + 1}
        </span>
        {label}
        <span className="text-ink-soft">· {card.kind === "q" && card.q.optional ? "Opsional" : "Wajib diisi"}</span>
      </p>

      {card.kind === "q" && (
        <>
          <QuestionCard
            key={card.q.id}
            onBack={idx === 0 ? undefined : () => go(Math.max(0, idx - 1))}
            q={card.q}
            value={s.answers[card.q.id]}
            onAnswer={(v) => {
              const answers: Answers = { ...s.answers, [card.q.id]: v };
              setResumed(false);
              update({ ...s, answers, step: -1 });
            }}
          />
          {card.q.type !== "text" && (
            <div className="mt-auto flex items-center justify-between pt-10">
              <BackBtn hidden={idx === 0} onClick={() => go(Math.max(0, idx - 1))} />
              <span className="text-[13px] text-ink-soft">Tersimpan otomatis</span>
            </div>
          )}
        </>
      )}

      {card.kind === "email" && (
        <EmailCard
          key="email"
          initial={s.email ?? ""}
          onBack={() => go(idx - 1)}
          onError={setToast}
          onNext={(email) => {
            setToast("");
            update({ ...s, email, step: -1 });
          }}
        />
      )}

      {card.kind === "review" && (
        <Review
          s={s}
          cards={cards}
          onEdit={go}
          onBack={() => go(idx - 1)}
          onDone={() => {
            const paidAlready = s.tier === "free" || s.paid.includes(s.tier);
            // Paket berbayar lewat halaman pembayaran (prototype: simulasi payment gateway), lalu ke hasil.
            router.push(paidAlready ? "/hasil" : "/bayar");
          }}
        />
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
          <div role="alert" className="pop flex w-full max-w-[460px] items-center gap-3 rounded-2xl border border-alert/15 bg-alert-wash px-4 py-3.5 text-[15px] text-alert shadow-[0_20px_40px_-20px_rgba(168,56,43,0.5)]">
            <Bang /> {toast}
          </div>
        </div>
      )}
    </main>
  );
}

/* ---------- penanda kartu ---------- */
function Dots({ cards, idx, isDone, onPick }: { cards: Card[]; idx: number; isDone: (c: Card) => boolean; onPick: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("[data-cur='1']")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [idx]);
  // kartu bisa dibuka bila semua sebelumnya sudah selesai
  const reach = (() => {
    const f = cards.findIndex((c) => !isDone(c));
    return f < 0 ? cards.length - 1 : f;
  })();
  return (
    <div className="mt-6">
      <p className="text-[14px] font-medium">
        Kartu {Math.min(idx + 1, cards.length)} dari {cards.length}
      </p>
      <div ref={ref} className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
        {cards.map((c, i) => {
          const done = isDone(c);
          const cur = i === idx;
          const can = i <= reach && !cur;
          return (
            <button
              key={i}
              data-cur={cur ? "1" : "0"}
              disabled={!can}
              onClick={() => onPick(i)}
              aria-label={`Kartu ${i + 1}${done ? ", sudah diisi" : ""}`}
              aria-current={cur ? "step" : undefined}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13.5px] tabular-nums transition ${
                cur ? "bg-white text-ink ring-2 ring-ink" : done ? "bg-[#DCEFE6] text-[#2F6A49] hover:bg-[#c9e6d7]" : "bg-ink/[0.05] text-ink/35"
              }`}
            >
              {c.kind === "email" ? "@" : c.kind === "review" ? "✓" : i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- email ---------- */
function EmailCard({ initial, onNext, onBack, onError }: { initial: string; onNext: (e: string) => void; onBack: () => void; onError: (m: string) => void }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState("");
  const [sug, setSug] = useState<string | null>(() => (initial ? suggestEmail(initial) : null));
  const inp = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setSug(v.trim() ? suggestEmail(v) : null), 350);
    return () => clearTimeout(t);
  }, [v]);

  function next() {
    const e = v.trim();
    const m = !e ? "Isi email untuk menerima hasil." : !isEmail(e) ? (sug ? `Cek lagi emailnya. Maksud Mama ${sug}?` : "Format email belum benar.") : "";
    if (m) {
      setErr(m);
      onError(`Belum lengkap: ${m}`);
      inp.current?.focus();
      return;
    }
    onNext(e.toLowerCase());
  }

  return (
    <section className="rise mt-4 flex flex-1 flex-col">
      <h1 className="text-[30px] leading-[1.15] md:text-[40px]">
        Email untuk menerima hasil <span className="text-coral">*</span>
      </h1>
      <div className="mt-8 flex items-end justify-between gap-3">
        <label htmlFor="email" className="text-[13px] font-medium tracking-[0.04em] text-ink-soft">EMAIL</label>
        {err && (
          <span className="pop inline-flex items-center gap-1.5 rounded-full bg-alert-wash px-3 py-1 text-[12.5px] font-medium text-alert">
            <Bang small /> Wajib diisi
          </span>
        )}
      </div>
      <input
        ref={inp}
        id="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="off"
        spellCheck={false}
        value={v}
        placeholder="nama@gmail.com"
        onChange={(e) => {
          setV(e.target.value);
          if (err) setErr("");
        }}
        onKeyDown={(e) => e.key === "Enter" && next()}
        aria-invalid={!!err}
        aria-describedby="email-help"
        className={`mt-2 w-full border-0 border-b-2 bg-transparent px-0 pb-3 pt-2 text-[20px] outline-none transition-colors placeholder:text-ink/30 focus:ring-0 md:text-[22px] ${
          err ? "border-alert" : "border-ink/15 focus:border-[#3FA58A]"
        }`}
      />
      {sug && (
        <p className="pop mt-4 text-[15.5px]">
          Apakah maksud Mama <b className="font-semibold">{sug}</b>?{" "}
          <button
            type="button"
            onClick={() => {
              setV(sug);
              setSug(null);
              setErr("");
            }}
            className="ml-1 font-medium text-[#2F7A64] underline underline-offset-4"
          >
            Pakai ini
          </button>
        </p>
      )}
      <p id="email-help" className="mt-4 text-[14px] text-ink-soft">Hasil dan pengingat dikirim ke email ini. Kami tidak mengirim promosi tanpa izin Mama.</p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-12">
        <BackBtn onClick={onBack} />
        {err && <p className="order-last w-full text-center text-[14.5px] text-[#B4532A] sm:order-none sm:w-auto">Belum lengkap: {err}</p>}
        <NextBtn onClick={next}>Lanjut</NextBtn>
      </div>
    </section>
  );
}

/* ---------- cek terakhir ---------- */
function Review({ s, cards, onEdit, onBack, onDone }: { s: Session; cards: Card[]; onEdit: (i: number) => void; onBack: () => void; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const free = s.tier === "free";
  const paidAlready = free || s.paid.includes(s.tier);

  const fmt = (q: Question) => {
    const a = s.answers[q.id];
    const vals = Array.isArray(a) ? a : [a];
    if (q.type === "text") return (a as string)?.trim() || "Tidak diisi";
    return vals.map((v) => q.options.find((o) => o.v === v)?.label ?? v).join(", ");
  };

  return (
    <section className="rise mt-4 flex flex-1 flex-col">
      <h1 className="text-[30px] leading-[1.15] text-coral-deep md:text-[40px]">
        {paidAlready ? "Cek terakhir sebelum melihat hasil" : "Cek terakhir sebelum pembayaran"} <span className="text-coral">*</span>
      </h1>
      <p className="mt-4 text-[16.5px] leading-relaxed">
        {paidAlready
          ? "Pastikan jawaban di bawah sudah sesuai. Hasil disusun dari jawaban ini."
          : `Pembayaran ini untuk 1 kali hasil ${tierName(s.tier)}, disusun dari jawaban yang Mama periksa di bawah.`}
      </p>

      <div className="sticky top-0 z-10 -mx-5 mt-6 bg-milk/90 px-5 py-3 backdrop-blur">
        <button
          onClick={() => setUnlocked((u) => !u)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-white"
          aria-pressed={unlocked}
        >
          <Pencil /> {unlocked ? "Selesai edit" : "Edit"}
        </button>
      </div>

      <div className="mt-2 rounded-2xl border border-ink/10 bg-cream/50 px-5 py-4 text-[14.5px]">
        <p className="font-medium">{unlocked ? "Ketuk Ubah pada jawaban yang ingin diganti." : "Review terkunci supaya tidak terubah tanpa sengaja."}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-soft">
          <li>Yang tampil hanya jawaban yang Mama pilih atau isi.</li>
          <li>Kalau ada yang keliru, tekan Edit di atas.</li>
        </ul>
      </div>

      <ol className="mt-4 space-y-3">
        {cards.map((c, i) => {
          if (c.kind === "review") return null;
          const title = c.kind === "q" ? c.q.prompt : "Email untuk menerima hasil";
          const ans = c.kind === "q" ? fmt(c.q) : s.email;
          return (
            <li key={i} className={`rounded-2xl border bg-white p-4 transition ${unlocked ? "border-ink/15" : "border-ink/[0.08]"}`}>
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#DCEFE6] text-[13px] text-[#2F6A49]">{c.kind === "email" ? "@" : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] text-ink-soft">{title}</p>
                  <p className="mt-1 flex items-start gap-2 text-[15.5px] font-medium">
                    <span className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#3FA58A] text-[9px] text-white">✓</span>
                    <span className="break-words">{ans}</span>
                  </p>
                </div>
                {unlocked && (
                  <button onClick={() => onEdit(i)} className="shrink-0 rounded-full border border-ink/15 px-3 py-1.5 text-[13.5px] font-medium hover:border-ink">
                    Ubah
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 rounded-2xl border border-ink/10 bg-white px-5 py-4 text-[15px] leading-relaxed">
        Hasil akan dikirim ke <b className="font-semibold">{s.email}</b>. Mama juga bisa membukanya langsung setelah ini{s.tier === "advanced" ? ", lengkap dengan tombol unduh PDF" : ""}.
      </p>

      <div className="mt-10 flex items-center justify-between gap-4 pb-4">
        <BackBtn onClick={onBack} />
        <NextBtn onClick={() => (paidAlready ? onDone() : setOpen(true))}>{paidAlready ? "Lihat hasil saya" : "Dapatkan hasil saya"}</NextBtn>
      </div>

      {open && <Checkout s={s} onClose={() => setOpen(false)} onPay={onDone} />}
    </section>
  );
}

/* ---------- langkah terakhir ---------- */
export function priceFor(s: Session) {
  const t = TIERS.find((x) => x.id === s.tier)!;
  const upgrade = s.tier === "advanced" && s.paid.includes("basic");
  return { name: t.name, price: upgrade ? 50000 : t.price, upgrade };
}

const paidAlreadyLabel = (s: Session) => (s.tier === "advanced" ? "Dapatkan hasil lengkap saya" : "Dapatkan hasil saya");

function Checkout({ s, onClose, onPay }: { s: Session; onClose: () => void; onPay: () => void }) {
  const items = [
    "Saya sudah memeriksa dan semua jawaban saya sudah sesuai.",
    "Saya paham pembayaran ini untuk 1 kali hasil assessment.",
    "Saya paham hasil MilkSense adalah panduan, bukan diagnosis atau pengganti konsultasi tenaga kesehatan.",
  ];
  const [chk, setChk] = useState([false, false, false]);
  const [warn, setWarn] = useState(false);
  const all = chk.every(Boolean);
  const { name, price, upgrade } = priceFor(s);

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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="co-title" onClick={(e) => e.stopPropagation()} className="sheet-up max-h-[92svh] w-full max-w-[620px] overflow-y-auto rounded-t-[28px] bg-white sm:rounded-[28px]">
        <div className="flex items-start justify-between gap-4 border-b border-ink/[0.08] px-6 py-5">
          <h2 id="co-title" className="font-sans text-[21px] font-semibold leading-snug tracking-[-0.015em]">Langkah terakhir sebelum melihat hasil Mama</h2>
          <button onClick={onClose} aria-label="Tutup" className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[22px] text-ink-soft hover:bg-milk">×</button>
        </div>
        <div className="space-y-3 px-6 py-5">
          {items.map((t, i) => (
            <button
              key={t}
              type="button"
              aria-pressed={chk[i]}
              onClick={() => {
                setChk((c) => c.map((x, j) => (j === i ? !x : x)));
                setWarn(false);
              }}
              className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-[15px] leading-snug transition ${
                chk[i] ? "border-[#3FA58A] bg-[#F0F8F4]" : warn ? "border-alert/50 bg-alert-wash/40" : "border-ink/10 hover:border-ink/25"
              }`}
            >
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 text-[12px] text-white transition ${chk[i] ? "border-[#3FA58A] bg-[#3FA58A]" : "border-ink/25"}`}>{chk[i] ? "✓" : ""}</span>
              {t}
            </button>
          ))}
          {warn && <p className="text-[14px] text-alert">Centang ketiga pernyataan di atas untuk melanjutkan.</p>}
          <p className="flex items-center gap-2 pt-2 text-[14px] text-ink-soft">
            <Lock /> Pembayaran aman lewat QRIS, virtual account, atau e-wallet. (Prototype: tanpa pembayaran sungguhan.)
          </p>
        </div>
        <div className="border-t border-ink/[0.08] px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#DCEFE6] px-3.5 py-1.5 text-[13.5px] font-medium text-[#2F6A49]">{upgrade ? "Upgrade, jawaban lama dipakai" : name}</span>
            <span className="font-sans text-[30px] font-semibold tracking-[-0.02em] text-[#2F6A49]">{rupiah(price)}</span>
          </div>
          <button
            onClick={() => (all ? onPay() : setWarn(true))}
            className={`arrow-btn mt-4 inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[16.5px] font-semibold transition ${
              all ? "bg-gradient-to-b from-[#2A9592] to-[#127C7A] text-white shadow-[0_12px_26px_-12px_rgba(228,96,78,0.8)] hover:brightness-105" : "bg-ink/[0.08] text-ink/45"
            }`}
          >
            {paidAlreadyLabel(s)}
            <svg viewBox="0 0 20 20" className="arrow h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10h11M11 5.5 15.5 10 11 14.5" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- bagian kecil ---------- */
function BackBtn({ onClick, hidden = false }: { onClick: () => void; hidden?: boolean }) {
  return (
    <button onClick={onClick} className={`inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 bg-white px-5 text-[15.5px] font-medium hover:border-ink/40 ${hidden ? "invisible" : ""}`}>
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M12.5 4.5 7 10l5.5 5.5" /></svg>
      Kembali
    </button>
  );
}
function NextBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="arrow-btn inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15.5px] font-medium text-white hover:bg-[#000000]">
      {children}
      <svg viewBox="0 0 20 20" className="arrow h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M7.5 4.5 13 10l-5.5 5.5" /></svg>
    </button>
  );
}
function Bang({ small = false }: { small?: boolean }) {
  return <span className={`grid shrink-0 place-items-center rounded-full bg-alert font-bold text-white ${small ? "h-4 w-4 text-[10px]" : "h-6 w-6 text-[13px]"}`}>!</span>;
}
function Shield() {
  return <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2.5 4 5v4.5c0 4 2.6 6.6 6 8 3.4-1.4 6-4 6-8V5l-6-2.5Z" /><path d="m7.5 10 1.8 1.8L12.8 8" /></svg>;
}
function Pencil() {
  return <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13.5 3.5 16.5 6.5 7 16H4v-3l9.5-9.5Z" /></svg>;
}
function Lock() {
  return <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#2F7A64]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></svg>;
}

function QuestionCard({ q, value, onAnswer, onBack }: { q: Question; value?: string | string[]; onAnswer: (v: string | string[]) => void; onBack?: () => void }) {
  if (q.type === "text") return <TextCard q={q} value={typeof value === "string" ? value : ""} onAnswer={onAnswer} onBack={onBack} />;
  return <ChoiceCard q={q} value={value} onAnswer={onAnswer} />;
}

function TextCard({ q, value, onAnswer, onBack }: { q: Question; value: string; onAnswer: (v: string) => void; onBack?: () => void }) {
  const [v, setV] = useState(value);
  const [err, setErr] = useState(false);
  const next = () => {
    if (!q.optional && v.trim().length < 3) return setErr(true);
    onAnswer(v.trim());
  };
  return (
    <section className="rise mt-4 flex flex-1 flex-col">
      <h1 className="text-[28px] leading-[1.2] md:text-[34px]">
        {q.prompt} {!q.optional && <span className="text-coral">*</span>}
      </h1>
      {q.help && <p className="mt-3 text-[16px] text-ink-soft">{q.help}</p>}
      <div className="mt-7 flex justify-end">
        {err && (
          <span className="pop inline-flex items-center gap-1.5 rounded-full bg-alert-wash px-3 py-1 text-[12.5px] font-medium text-alert">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-alert text-[10px] font-bold text-white">!</span> Wajib diisi
          </span>
        )}
      </div>
      <textarea
        value={v}
        onChange={(e) => {
          setV(e.target.value);
          if (err) setErr(false);
        }}
        rows={5}
        maxLength={600}
        placeholder={q.placeholder}
        aria-invalid={err}
        className={`mt-2 w-full resize-none rounded-[20px] border-2 bg-white px-5 py-4 text-[17px] leading-relaxed outline-none transition placeholder:text-ink/30 focus:border-ink ${err ? "border-alert" : "border-ink/15"}`}
      />
      <div className="mt-2 flex items-center justify-between text-[13px] text-ink-soft">
        <span>{err ? <span className="text-alert">Tulis minimal satu kalimat singkat.</span> : "Jawaban ini membantu tim forMama memahami kondisi Mama."}</span>
        <span className="tabular-nums">{v.length}/600</span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 pt-10">
        {onBack ? <BackBtn onClick={onBack} /> : <span />}
        <div className="flex gap-3">
        {q.optional && !v.trim() && (
          <button onClick={() => onAnswer("")} className="inline-flex h-12 items-center rounded-full border border-ink/15 bg-white px-5 text-[15.5px] font-medium">Lewati</button>
        )}
        <button onClick={next} className="arrow-btn inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15.5px] font-medium text-white">
          Lanjut
          <svg viewBox="0 0 20 20" className="arrow h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M7.5 4.5 13 10l-5.5 5.5" /></svg>
        </button>
        </div>
      </div>
    </section>
  );
}

function ChoiceCard({ q, value, onAnswer }: { q: Question; value?: string | string[]; onAnswer: (v: string | string[]) => void }) {
  const [multi, setMulti] = useState<string[]>(Array.isArray(value) ? value : []);
  const toggle = (v: string) =>
    setMulti((cur) => (v === "none" ? (cur.includes("none") ? [] : ["none"]) : cur.includes(v) ? cur.filter((x) => x !== v) : [...cur.filter((x) => x !== "none"), v]));

  return (
    <section className="rise mt-4">
      <h1 className="text-[28px] leading-[1.2] md:text-[34px]">
        {q.prompt} <span className="text-coral">*</span>
      </h1>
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

function SafetyStop({ level, reasons, advice, onEdit, onReset }: { level: "urgent" | "soon"; reasons: string[]; advice: string[]; onEdit: () => void; onReset: () => void }) {
  const urgent = level === "urgent";
  return (
    <main className="mx-auto flex min-h-[100svh] max-w-app flex-col px-5 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <Logo small />
        <button onClick={onReset} className="text-[14px] font-medium text-ink-soft hover:text-ink">Reset ulang</button>
      </div>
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
        {advice.map((x) => <p key={x} className="mt-3 text-[15px] font-medium leading-relaxed">{x}</p>)}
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
        <button onClick={onEdit} className="mt-1 text-[15px] font-medium text-ink-soft underline underline-offset-4 hover:text-ink">Ubah jawaban tadi</button>
      </div>
    </main>
  );
}
