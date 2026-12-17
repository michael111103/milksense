import Link from "next/link";

/** Tetes susu: motif MilkSense (dipakai di logo dan penanda progres). */
export function Drop({ className = "", fill = "#E97161", level = 1 }: { className?: string; fill?: string; level?: number }) {
  const id = `d${Math.round(level * 100)}`;
  return (
    <svg viewBox="0 0 24 30" className={className} aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d="M12 1.5C12 1.5 3 12.2 3 19a9 9 0 0 0 18 0C21 12.2 12 1.5 12 1.5Z" />
        </clipPath>
      </defs>
      <path d="M12 1.5C12 1.5 3 12.2 3 19a9 9 0 0 0 18 0C21 12.2 12 1.5 12 1.5Z" fill="none" stroke={fill} strokeWidth="1.6" />
      <rect x="0" y={30 - 30 * level} width="24" height="30" fill={fill} clipPath={`url(#${id})`} />
    </svg>
  );
}

export function Logo({ href = "/", small = false }: { href?: string; small?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-baseline gap-2" aria-label="MilkSense by forMama">
      <Drop className={small ? "h-5 w-4 self-center" : "h-6 w-5 self-center"} level={0.55} />
      <span className={`font-serif font-semibold tracking-[-0.02em] text-ink ${small ? "text-[20px]" : "text-[24px]"}`}>MilkSense</span>
      <span className="text-[13px] text-ink-soft">by forMama</span>
    </Link>
  );
}

/** Penanda prototype: data contoh, menunggu konten klinis forMama. */
export function PrototypeNote({ className = "" }: { className?: string }) {
  return (
    <p className={`rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] leading-snug text-amber ${className}`}>
      Prototype: pertanyaan, aturan, dan data bahan aktif di sini masih contoh. Isi final disusun dan disetujui tim klinis forMama.
    </p>
  );
}

export function Disclaimer({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[13px] leading-relaxed text-ink-soft ${className}`}>
      MilkSense membantu Mama memahami kemungkinan penyebab produksi ASI yang dirasa kurang. MilkSense tidak menggantikan diagnosis atau konsultasi
      tenaga kesehatan, tidak menjanjikan peningkatan produksi ASI, dan tidak memberikan resep obat.
    </p>
  );
}
