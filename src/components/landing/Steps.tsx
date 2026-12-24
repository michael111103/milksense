"use client";

import { useEffect, useRef, useState } from "react";

const COLORS = ["#127C7A", "#FF9F7A", "#5E8FC7"];

/**
 * Tiga langkah dengan animasi bertahap.
 * Saat pertama kali sampai di bagian ini (setelah halaman dibuka/di-refresh), scroll dikunci sebentar:
 * setiap gulir ke bawah memunculkan satu bagian (langkah 1, garis, langkah 2, garis, langkah 3).
 * Setelah semuanya muncul, kunci dilepas. Gulir ke atas tidak memutar ulang animasi.
 */
export function Steps({ steps }: { steps: [string, string][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const st = useRef({ stage: 0, total: 5, locked: false, done: false, last: 0, acc: 0, ty: 0 });

  useEffect(() => {
    const s = st.current;
    const el = ref.current;
    if (!el) return;
    const md = window.matchMedia("(min-width: 768px)");
    s.total = md.matches ? 5 : 3;
    const finish = () => {
      s.done = true;
      s.stage = s.total;
      setStage(99);
      unlock();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

    const html = document.documentElement;
    const lock = () => {
      s.locked = true;
      html.style.overflow = "hidden";
    };
    const unlock = () => {
      s.locked = false;
      html.style.overflow = "";
    };
    const advance = () => {
      const now = Date.now();
      if (now - s.last < 480) return;
      s.last = now;
      s.stage = Math.min(s.total, s.stage + 1);
      setStage(s.stage);
      if (s.stage >= s.total) setTimeout(finish, 650);
    };
    const release = () => unlock();

    const onScroll = () => {
      if (s.done || s.locked) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < 0) return finish(); // sudah terlewat (misalnya lompat lewat menu)
      if (r.top < vh * 0.55 && r.bottom > vh * 0.5) {
        const nav = 68;
        const target = window.scrollY + r.top - nav - Math.max(0, (vh - nav - r.height) / 2);
        window.scrollTo({ top: target, behavior: "smooth" });
        lock();
        s.last = Date.now() - 200;
        if (s.stage === 0) advance();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (!s.locked) return;
      if (e.deltaY < -4) return release();
      e.preventDefault();
      s.acc += e.deltaY;
      if (s.acc > 30) {
        s.acc = 0;
        advance();
      }
    };
    const onTouchStart = (e: TouchEvent) => (s.ty = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (!s.locked) return;
      const dy = s.ty - e.touches[0].clientY;
      if (dy < -24) return release();
      e.preventDefault();
      if (dy > 28) {
        s.ty = e.touches[0].clientY;
        advance();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!s.locked) return;
      if (["ArrowDown", "PageDown", " ", "Spacebar"].includes(e.key)) {
        e.preventDefault();
        advance();
      } else if (["ArrowUp", "PageUp", "Home"].includes(e.key)) release();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    onScroll();
    return () => {
      unlock();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // urutan desktop: 1=langkah1, 2=garis1, 3=langkah2, 4=garis2, 5=langkah3. HP: 1,2,3 = langkah 1,2,3.
  const shown = (i: number) => (stage >= 99 ? true : st.current.total === 5 ? stage >= i * 2 + 1 : stage >= i + 1);
  const line = (k: number) => stage >= 99 || (st.current.total === 5 && stage >= k * 2);

  return (
    <div ref={ref} className="relative mt-16">
      <div className="absolute left-[16.6%] right-[16.6%] top-[46px] hidden h-[2px] md:flex" aria-hidden>
        {[1, 2].map((k) => (
          <span key={k} className="relative h-full flex-1 overflow-hidden rounded-full bg-ink/10">
            <span
              className="absolute inset-0 origin-left rounded-full transition-transform duration-700 ease-out"
              style={{ transform: `scaleX(${line(k) ? 1 : 0})`, background: `linear-gradient(90deg, ${COLORS[k - 1]}, ${COLORS[k]})` }}
            />
          </span>
        ))}
      </div>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
        {steps.map(([t, d], i) => (
          <li
            key={t}
            className="relative text-center transition-all duration-700 ease-out"
            style={{ opacity: shown(i) ? 1 : 0, transform: shown(i) ? "none" : "translateY(18px)" }}
          >
            <Mark n={i + 1} on={shown(i)} />
            <h3 className="mt-6 font-sans text-[21px] font-medium tracking-[-0.02em]">{t}</h3>
            <p className="mx-auto mt-2 max-w-[300px] text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Mark({ n, on }: { n: number; on: boolean }) {
  const R = 40;
  const C = 2 * Math.PI * R;
  const len = (C * n) / 3 - (n === 3 ? 0 : 1);
  const color = COLORS[n - 1];
  const a = ((-90 + 120 * n) * Math.PI) / 180;
  return (
    <span className="relative mx-auto block h-[92px] w-[92px]">
      <span className="absolute inset-[10px] rounded-full bg-white shadow-[0_14px_30px_-16px_rgba(19,26,46,0.35)]" />
      <svg viewBox="0 0 92 92" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="46" cy="46" r={R} fill="none" stroke="rgba(19,26,46,0.08)" strokeWidth="3" />
        <circle
          cx="46"
          cy="46"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${len} ${C}`}
          strokeDashoffset={on ? 0 : len}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.2,.7,.2,1) .15s" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-sans text-[34px] font-light leading-none tracking-[-0.04em]">{n}</span>
      <span
        className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-[#EDF1F6] transition-all duration-300"
        style={{ background: color, left: 46 + R * Math.cos(a), top: 46 + R * Math.sin(a), opacity: on ? 1 : 0, transitionDelay: on ? "1s" : "0s", transform: `translate(-50%,-50%) scale(${on ? 1 : 0.3})` }}
      />
    </span>
  );
}
