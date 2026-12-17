"use client";

import { useEffect, useMemo, useState } from "react";
import { Report } from "@/components/report/Report";
import { evaluate } from "@/lib/engine";
import { SAMPLE } from "@/lib/sample";

/** Semua tautan ke /contoh di halaman ini membuka contoh hasil sebagai pop-up di atas halaman yang diburamkan. */
export function SampleModal() {
  const [open, setOpen] = useState(false);
  const r = useMemo(() => evaluate(SAMPLE.answers, "advanced"), []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href="/contoh"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-ink/25 backdrop-blur-md" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Contoh hasil MilkSense"
        onClick={(e) => e.stopPropagation()}
        className="sheet-up absolute inset-x-2 bottom-2 top-6 mx-auto max-w-[1240px] overflow-hidden rounded-[24px] bg-white shadow-[0_40px_100px_-30px_rgba(46,39,51,0.6)] sm:inset-x-4 md:inset-x-8 md:bottom-8 md:top-8 md:rounded-[30px]"
      >
        <Report s={SAMPLE} r={r} sample onClose={() => setOpen(false)} />
      </div>
    </div>
  );
}
