"use client";

import { useEffect, useState } from "react";
import { Drop } from "@/components/brand";

/** HP yang memutar alur MilkSense sendiri: pertanyaan → cek keamanan → hasil. */
const SCENES = 5;
const DUR = [2600, 2600, 2300, 4200, 3200];

export function PhoneDemo() {
  const [s, setS] = useState(0);
  const [tap, setTap] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setS(3);
      return;
    }
    let alive = true;
    let t1: ReturnType<typeof setTimeout>, t2: ReturnType<typeof setTimeout>;
    const run = (i: number) => {
      setS(i);
      setTap(false);
      if (i < 2) t1 = setTimeout(() => alive && setTap(true), 1300);
      t2 = setTimeout(() => alive && run((i + 1) % SCENES), DUR[i]);
    };
    run(0);
    return () => {
      alive = false;
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const progress = [0.25, 0.55, 0.8, 1, 1][s];

  return (
    <div className="relative mx-auto w-[260px] sm:w-[290px]">
      <div className="rounded-[46px] bg-[#141115] p-[9px] shadow-[0_50px_90px_-30px_rgba(60,30,40,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.08)]">
        <div className="relative h-[540px] overflow-hidden rounded-[38px] bg-milk sm:h-[600px]">
          <div className="absolute left-1/2 top-2.5 z-20 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-[#141115]" />
          {/* status */}
          <div className="flex items-center justify-between px-6 pb-2 pt-3.5 text-[12px] font-semibold text-ink">
            <span>9:41</span>
            <span className="flex gap-1">
              <span className="h-2.5 w-4 rounded-[3px] border border-ink/70" />
            </span>
          </div>
          {/* top bar */}
          <div className="flex items-center gap-2 px-5 pt-4">
            <Drop className="h-[22px] w-[18px] transition-all duration-700" level={progress} />
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-coral transition-[width] duration-700 ease-out" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>

          <div className="relative mt-5 h-full px-5">
            {/* Q1 */}
            <Scene on={s === 0}>
              <p className="text-[12px] text-ink-soft">Cara menyusui</p>
              <p className="mt-1.5 font-serif text-[21px] leading-[1.2]">Saat ini Mama memberi ASI dengan cara apa?</p>
              <div className="mt-5 space-y-2.5">
                {["Menyusu langsung", "Pumping saja", "Kombinasi keduanya"].map((o, i) => (
                  <Opt key={o} on={tap && i === 1}>{o}</Opt>
                ))}
              </div>
              <Finger show={s === 0} at={tap ? 1 : -1} />
            </Scene>
            {/* Q2 */}
            <Scene on={s === 1}>
              <p className="text-[12px] text-ink-soft">Pumping</p>
              <p className="mt-1.5 font-serif text-[21px] leading-[1.2]">Berapa kali Mama pumping dalam 24 jam?</p>
              <div className="mt-5 space-y-2.5">
                {["Kurang dari 5 kali", "5–7 kali", "8 kali atau lebih"].map((o, i) => (
                  <Opt key={o} on={tap && i === 0}>{o}</Opt>
                ))}
              </div>
              <Finger show={s === 1} at={tap ? 0 : -1} />
            </Scene>
            {/* safety */}
            <Scene on={s === 2}>
              <div className="flex h-[360px] flex-col items-center justify-center text-center">
                <div className="relative grid h-24 w-24 place-items-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-sage/70 [animation-duration:1.6s]" />
                  <span className="relative grid h-20 w-20 place-items-center rounded-full bg-[#DCEBD9]">
                    <svg viewBox="0 0 24 24" className="h-9 w-9 text-sage-deep" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" className="draw" /></svg>
                  </span>
                </div>
                <p className="mt-6 font-serif text-[21px] leading-tight">Tidak ada tanda bahaya</p>
                <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">Kita lanjut melihat apa yang paling mungkin berpengaruh.</p>
              </div>
            </Scene>
            {/* result */}
            <Scene on={s >= 3}>
              <p className="text-[12px] text-ink-soft">Hasil untuk Mama · pumping</p>
              <p className="mt-1.5 font-serif text-[20px] leading-[1.2]">3 hal yang paling mungkin berpengaruh</p>
              <div className="mt-4 space-y-2">
                {[
                  ["Frekuensi pumping belum optimal", "Prioritas pertama", 1],
                  ["Ukuran corong perlu dicek", "Bisa dicoba minggu ini", 0.65],
                  ["Obat yang diminum", "Diskusikan dengan dokter", 0.35],
                ].map(([t, sub, l], i) => (
                  <div key={t as string} className="pop flex gap-2.5 rounded-2xl bg-white p-3 shadow-[0_1px_0_rgba(58,51,64,0.06)]" style={{ animationDelay: `${i * 160 + 150}ms` }}>
                    <Drop className="mt-0.5 h-5 w-4 shrink-0" level={l as number} />
                    <span>
                      <span className="block text-[13.5px] font-medium leading-snug">{t}</span>
                      <span className="text-[12px] text-ink-soft">{sub}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="pop mt-3 rounded-2xl bg-[#E4EEDF] p-3" style={{ animationDelay: "700ms" }}>
                <p className="text-[11.5px] text-sage-deep">Bahan aktif yang aman untuk Mama</p>
                <p className="mt-0.5 text-[14px] font-medium text-[#3E4A30]">Daun kelor</p>
              </div>
            </Scene>
          </div>
        </div>
      </div>
    </div>
  );
}

function Scene({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div className={`absolute inset-x-5 top-0 transition-all duration-500 ease-out ${on ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-6 opacity-0"}`} aria-hidden={!on}>
      {on && children}
    </div>
  );
}

function Opt({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-[14px] transition-all duration-300 ${on ? "scale-[0.98] border-coral bg-coral-wash" : "border-ink/10 bg-white"}`}>
      <span className={`grid h-4 w-4 place-items-center rounded-full border-2 transition-colors ${on ? "border-coral bg-coral" : "border-ink/25"}`}>
        {on && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
      {children}
    </div>
  );
}

function Finger({ show, at }: { show: boolean; at: number }) {
  if (!show) return null;
  const top = at < 0 ? 330 : 150 + at * 58;
  return (
    <span
      className="pointer-events-none absolute right-6 h-9 w-9 rounded-full border-2 border-white/90 bg-ink/25 shadow-lg backdrop-blur-sm transition-all duration-700 ease-out"
      style={{ top, transform: at < 0 ? "scale(1)" : "scale(0.85)" }}
      aria-hidden
    />
  );
}
