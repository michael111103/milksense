"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Panggung hero: latar gradasi susu hangat yang bergerak pelan, dan isi yang sedikit miring mengikuti kursor (desktop). */
export function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
        el.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
      });
    };
    const leave = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="stage relative isolate overflow-hidden rounded-[28px] md:rounded-[40px]">
      <div className="absolute inset-0 -z-10 bg-[#FFE9DC]" aria-hidden>
        <span className="blob left-[-10%] top-[-20%] h-[70%] w-[55%] bg-[#FFB89A] [animation-duration:19s]" />
        <span className="blob right-[-12%] top-[-10%] h-[65%] w-[50%] bg-[#F7A8C0] [animation-delay:-6s] [animation-duration:23s]" />
        <span className="blob bottom-[-25%] left-[18%] h-[70%] w-[45%] bg-[#FFE3A3] [animation-delay:-11s] [animation-duration:21s]" />
        <span className="blob bottom-[-20%] right-[8%] h-[60%] w-[40%] bg-[#CDB9F5] [animation-delay:-3s] [animation-duration:25s]" />
        <span className="blob left-[38%] top-[25%] h-[45%] w-[30%] bg-[#BFE6D2] [animation-delay:-8s] [animation-duration:17s]" />
        <span className="absolute inset-0 bg-[radial-gradient(600px_circle_at_var(--mx,50%)_var(--my,40%),rgba(255,255,255,0.55),transparent_60%)] transition-[background] duration-300" />
        <span className="grain absolute inset-0 opacity-[0.18] mix-blend-overlay" />
      </div>
      <div className="stage-tilt">{children}</div>
    </div>
  );
}
