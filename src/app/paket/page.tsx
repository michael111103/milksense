"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import type { Tier } from "@/lib/bank";
import { loadSession, saveSession, type Session } from "@/lib/store";
import { rupiah, TIERS } from "@/lib/tiers";

export default function Paket() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [pay, setPay] = useState<{ tier: Tier; price: number; label: string } | null>(null);

  useEffect(() => {
    const cur = loadSession();
    if (!cur?.consent) router.replace("/cek");
    else setS(cur);
  }, [router]);

  if (!s) return <div className="min-h-[100svh]" />;
  const upgrade = s.tier === "basic";

  function confirm() {
    if (!s || !pay) return;
    const next: Session = { ...s, tier: pay.tier, paid: [...s.paid, pay.tier], step: -1 };
    saveSession(next);
    router.push("/cek");
  }

  return (
    <main className="mx-auto min-h-[100svh] max-w-[980px] px-5 pb-12 pt-5">
      <Logo small />
      <section className="rise mt-8 max-w-[620px]">
        <h1 className="text-[30px] leading-[1.15] md:text-[36px]">
          {upgrade ? "Lengkapi jadi Milk Supply Insight" : "Milk Check selesai. Mau lanjut lebih dalam?"}
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
          {upgrade
            ? "Jawaban Mama sebelumnya dipakai lagi. Mama cukup menjawab pertanyaan tambahan tentang riwayat kehamilan, persalinan, dan kondisi hormonal."
            : "Tidak ada tanda bahaya dari jawaban Mama. Hasil Milk Check gratis sudah bisa dilihat, atau lanjutkan untuk analisis dan rekomendasi yang lebih lengkap."}
        </p>
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {TIERS.filter((t) => !t.soon && (upgrade ? t.id === "advanced" : true)).map((t) => {
          const price = upgrade && t.id === "advanced" ? 50000 : t.price;
          const current = t.id === "free";
          return (
            <div key={t.id} className={`card flex flex-col p-6 ${t.id === "advanced" ? "border-coral ring-2 ring-coral/25" : ""}`}>
              <p className="text-[14px] text-ink-soft">{t.tag}</p>
              <h2 className="mt-1 text-[22px]">{t.name}</h2>
              <p className="mt-3 font-serif text-[28px]">{upgrade ? `+${rupiah(price)}` : rupiah(price)}</p>
              <p className="text-[13.5px] text-ink-soft">{t.duration}</p>
              <ul className="mt-4 flex-1 space-y-2 text-[14.5px] leading-snug">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    {f}
                  </li>
                ))}
              </ul>
              {current ? (
                <Link href="/hasil" className="btn-ghost mt-6">Lihat hasil gratis</Link>
              ) : (
                <button onClick={() => setPay({ tier: t.id as Tier, price, label: upgrade ? "Upgrade ke Milk Supply Insight" : t.name })} className={`mt-6 ${t.id === "advanced" ? "btn-primary" : "btn-ghost"}`}>
                  Pilih {t.name}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {upgrade && (
        <Link href="/hasil" className="mt-6 inline-block text-[15px] text-ink-soft hover:text-ink">← Kembali ke hasil</Link>
      )}

      {pay && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={() => setPay(null)}>
          <div className="rise w-full max-w-[420px] rounded-[24px] bg-white p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Pembayaran">
            <h2 className="text-[24px]">Pembayaran</h2>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-milk p-4">
              <span className="text-[15.5px]">{pay.label}</span>
              <span className="font-serif text-[20px]">{rupiah(pay.price)}</span>
            </div>
            <p className="mt-4 text-[14px] text-ink-soft">Metode pembayaran: QRIS, virtual account, dan e-wallet.</p>
            <p className="mt-4 rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] text-amber">Prototype: ini simulasi, tidak ada pembayaran sungguhan.</p>
            <button onClick={confirm} className="btn-primary mt-5 w-full">Bayar (simulasi)</button>
            <button onClick={() => setPay(null)} className="mt-3 w-full text-[15px] text-ink-soft hover:text-ink">Batal</button>
          </div>
        </div>
      )}
    </main>
  );
}
