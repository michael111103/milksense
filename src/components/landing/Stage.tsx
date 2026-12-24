"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Panggung hero: laguna teal ke biru malam dengan cahaya lembut, kartu kaca mengambang, isi sedikit miring mengikuti kursor (desktop). */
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
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,#0E5E5D_0%,#0F3B4A_55%,#131A2E_100%)]" aria-hidden>
        <span className="blob left-[-12%] top-[-25%] h-[75%] w-[55%] bg-[#2A9592] opacity-70 [animation-duration:19s]" />
        <span className="blob right-[-14%] top-[-18%] h-[70%] w-[50%] bg-[#FF9F7A] opacity-45 [animation-delay:-6s] [animation-duration:23s]" />
        <span className="blob bottom-[-30%] left-[20%] h-[70%] w-[50%] bg-[#8FB6E3] opacity-40 [animation-delay:-11s] [animation-duration:21s]" />
        <span className="absolute inset-0 bg-[radial-gradient(600px_circle_at_var(--mx,50%)_var(--my,40%),rgba(255,255,255,0.16),transparent_60%)] transition-[background] duration-300" />
        <span className="grain absolute inset-0 opacity-[0.14] mix-blend-overlay" />
      </div>
      <div className="stage-tilt">{children}</div>
    </div>
  );
}
