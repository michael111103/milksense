"use client";

import { useContentVersion } from "./ContentProvider";

/** Penanda prototype: tampil selama aplikasi masih memakai konten contoh bawaan. */
export function PrototypeNote({ className = "" }: { className?: string }) {
  if (useContentVersion() > 0) return null;
  return (
    <p className={`rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] leading-snug text-amber ${className}`}>
      Prototype: pertanyaan, aturan, dan data bahan aktif di sini masih contoh. Isi final disusun dan disetujui tim klinis forMama.
    </p>
  );
}
