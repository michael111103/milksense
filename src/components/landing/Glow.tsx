"use client";

import { useRef, type ReactNode } from "react";

/** Garis tepi kartu menyala mengikuti kursor. */
export function Glow({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        ref.current?.querySelectorAll<HTMLElement>(".glow-card").forEach((c) => {
          const r = c.getBoundingClientRect();
          c.style.setProperty("--gx", `${e.clientX - r.left}px`);
          c.style.setProperty("--gy", `${e.clientY - r.top}px`);
        });
      }}
    >
      {children}
    </div>
  );
}
