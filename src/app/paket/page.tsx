"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import type { Tier } from "@/lib/bank";
import { loadSession, saveSession, type Session } from "@/lib/store";
import { rupiah, TIERS } from "@/lib/tiers";

/** Pilih paket. Belum bayar di sini: Mama menjawab pertanyaan paketnya dulu, cek terakhir, baru membayar. */
export default function Paket() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);

  useEffect(() => {
    const cur = loadSession();
    if (!cur?.consent) router.replace("/cek");
    else setS(cur);
  }, [router]);

  if (!s) return <div className="min-h-[100svh]" />;
  const upgrade = s.paid.includes("basic");

  function pick(tier: Tier) {
    if (!s) return;
    const next: Session = { ...s, tier, planChosen: true, step: -1 };
    saveSession(next);
    router.push("/cek");
  }

  return (
    <main className="mx-auto min-h-[100svh] max-w-[1040px] px-5 pb-12 pt-5">
      <Logo small />
      <section className="rise mt-8 max-w-[640px]">
        <h1 className="font-sans text-[32px] font-medium leading-[1.1] tracking-[-0.03em] md:text-[44px]">
          {upgrade ? "Lengkapi jadi Milk Supply Insight" : "Tidak ada tanda bahaya. Mau lanjut lebih dalam?"}
        </h1>
        <p className="mt-4 text-[16.5px] leading-relaxed text-ink-soft">
          {upgrade
            ? "Jawaban Mama sebelumnya dipakai lagi. Mama cukup menjawab pertanyaan tambahan tentang riwayat kehamilan, persalinan, dan kondisi hormonal."
            : "Hasil Milk Check gratis sudah bisa dilihat. Pilih paket berbayar untuk analisis yang lebih lengkap. Mama menjawab pertanyaannya dulu, pembayaran di langkah terakhir."}
        </p>
      </section>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {TIERS.filter((t) => !t.soon && (upgrade ? t.id === "advanced" : true)).map((t, i) => {
          const price = upgrade && t.id === "advanced" ? 50000 : t.price;
          const hot = t.id === "advanced";
          return (
            <div key={t.id} className={`rise relative flex flex-col rounded-[28px] p-7 ${hot ? "bg-ink text-white" : "border border-ink/[0.08] bg-white"}`} style={{ animationDelay: `${i * 80}ms` }}>
              {hot && <span className="absolute -top-3 left-7 rounded-full bg-coral px-3 py-1 text-[12.5px] font-medium text-white">Paling lengkap</span>}
              <p className={`text-[14px] ${hot ? "text-white/60" : "text-ink-soft"}`}>{t.tag}</p>
              <h2 className="mt-1 font-sans text-[22px] font-medium tracking-[-0.02em]">{t.name}</h2>
              <p className="mt-3 font-sans text-[34px] font-medium tracking-[-0.03em]">{upgrade ? `+${rupiah(price)}` : rupiah(price)}</p>
              <p className={`text-[13.5px] ${hot ? "text-white/60" : "text-ink-soft"}`}>{t.duration}</p>
              <ul className="mt-5 flex-1 space-y-2 text-[14.5px] leading-snug">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${hot ? "bg-[#F7A8C0]" : "bg-coral"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => pick(t.id as Tier)}
                className={`mt-7 inline-flex h-12 items-center justify-center rounded-full text-[15.5px] font-medium transition ${hot ? "bg-coral text-white hover:bg-coral-deep" : "border border-ink/15 hover:border-ink hover:bg-ink hover:text-white"}`}
              >
                {t.id === "free" ? "Lihat hasil gratis" : `Pilih ${t.name}`}
              </button>
            </div>
          );
        })}
      </div>
      {upgrade && (
        <Link href="/hasil" className="mt-6 inline-block text-[15px] text-ink-soft hover:text-ink">← Kembali ke hasil</Link>
      )}
    </main>
  );
}
