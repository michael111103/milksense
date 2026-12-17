import Link from "next/link";
import { Logo } from "@/components/brand";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: [string, string][] }) {
  return (
    <main className="mx-auto max-w-[760px] px-5 pb-20 pt-6">
      <div className="flex items-center justify-between">
        <Logo small />
        <Link href="/" className="text-[14.5px] text-ink-soft hover:text-ink">← Kembali ke beranda</Link>
      </div>
      <h1 className="mt-12 font-sans text-[34px] font-medium tracking-[-0.03em] md:text-[44px]">{title}</h1>
      <p className="mt-2 text-[14px] text-ink-soft">Terakhir diperbarui {updated}</p>
      <p className="mt-6 rounded-2xl bg-amber-wash px-4 py-3 text-[14px] text-amber">Draf untuk prototype. Isi final disusun dan disetujui forMama bersama penasihat hukum sebelum peluncuran.</p>
      <div className="mt-10 space-y-8">
        {sections.map(([h, b]) => (
          <section key={h}>
            <h2 className="font-sans text-[20px] font-medium tracking-[-0.015em]">{h}</h2>
            <p className="mt-2 text-[16px] leading-relaxed text-ink-soft">{b}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
