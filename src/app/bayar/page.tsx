"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import { priceFor } from "@/app/cek/Flow";
import { loadSession, saveSession, type Session } from "@/lib/store";
import { rupiah } from "@/lib/tiers";

/**
 * Halaman pembayaran (simulasi prototype).
 * Versi produksi: tombol bayar membuat transaksi di server lalu mengarahkan Mama ke halaman payment gateway;
 * hasil baru terbuka setelah server menerima konfirmasi pembayaran dari gateway.
 */
const METHODS = [
  { id: "qris", t: "QRIS", d: "Scan dari aplikasi bank atau e-wallet apa pun" },
  { id: "va", t: "Virtual account", d: "BCA, Mandiri, BNI, BRI, Permata" },
  { id: "ewallet", t: "E-wallet", d: "GoPay, OVO, DANA, ShopeePay" },
];

export default function Bayar() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [m, setM] = useState("qris");
  const [state, setState] = useState<"idle" | "busy" | "ok">("idle");

  useEffect(() => {
    const cur = loadSession();
    if (!cur?.consent || !cur.email) return router.replace("/cek");
    if (cur.tier === "free" || cur.paid.includes(cur.tier)) return router.replace("/hasil");
    setS(cur);
  }, [router]);

  if (!s) return <div className="min-h-[100svh]" />;
  const { name, price, upgrade } = priceFor(s);
  const order = "MS-" + s.startedAt.replace(/\D/g, "").slice(2, 12);

  function pay() {
    if (!s) return;
    setState("busy");
    setTimeout(() => {
      saveSession({ ...s, paid: [...s.paid, s.tier], step: -1 });
      setState("ok");
      setTimeout(() => router.replace("/hasil"), 1400);
    }, 1300);
  }

  if (state === "ok")
    return (
      <main className="mx-auto flex min-h-[100svh] max-w-[480px] flex-col items-center justify-center px-5 text-center">
        <span className="pop grid h-20 w-20 place-items-center rounded-full bg-[#DCEFE6]">
          <svg viewBox="0 0 24 24" className="h-9 w-9 text-[#2F7A64]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" className="draw" /></svg>
        </span>
        <h1 className="mt-6 font-sans text-[28px] font-medium tracking-[-0.02em]">Pembayaran berhasil</h1>
        <p className="mt-2 text-[15.5px] text-ink-soft">Menyiapkan hasil Mama…</p>
      </main>
    );

  return (
    <main className="mx-auto min-h-[100svh] max-w-[560px] px-5 pb-12 pt-5">
      <Logo small />
      <p className="mt-6 rounded-2xl bg-amber-wash px-4 py-3 text-[13.5px] text-amber">
        Prototype: ini simulasi halaman payment gateway, tidak ada pembayaran sungguhan.
      </p>

      <section className="rise mt-6 rounded-[24px] border border-ink/[0.08] bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13.5px] text-ink-soft">Pesanan {order}</p>
            <p className="mt-1 text-[17px] font-medium">{upgrade ? "Upgrade ke " : ""}MilkSense {name}</p>
            <p className="mt-0.5 text-[14px] text-ink-soft">Hasil dikirim ke {s.email}</p>
          </div>
          <p className="font-sans text-[26px] font-semibold tracking-[-0.02em]">{rupiah(price)}</p>
        </div>
      </section>

      <h1 className="mt-8 font-sans text-[20px] font-medium">Pilih metode pembayaran</h1>
      <div className="mt-3 space-y-2.5" role="radiogroup" aria-label="Metode pembayaran">
        {METHODS.map((x) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={m === x.id}
            onClick={() => setM(x.id)}
            className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left transition ${m === x.id ? "border-coral bg-coral-wash" : "border-ink/10 bg-white hover:border-ink/25"}`}
          >
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${m === x.id ? "border-coral" : "border-ink/25"}`}>
              {m === x.id && <span className="h-2.5 w-2.5 rounded-full bg-coral" />}
            </span>
            <span>
              <span className="block text-[15.5px] font-medium">{x.t}</span>
              <span className="text-[13.5px] text-ink-soft">{x.d}</span>
            </span>
          </button>
        ))}
      </div>

      <button onClick={pay} disabled={state === "busy"} className="mt-8 inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full bg-ink text-[16.5px] font-semibold text-white transition hover:bg-[#1E1823] disabled:opacity-70">
        {state === "busy" ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> Memproses…
          </>
        ) : (
          `Bayar ${rupiah(price)} (simulasi)`
        )}
      </button>
      <button onClick={() => router.push("/cek")} className="mt-4 w-full text-[15px] text-ink-soft hover:text-ink">
        Kembali ke cek terakhir
      </button>
      <p className="mt-6 text-center text-[12.5px] leading-relaxed text-ink-soft">
        Hasil terbuka otomatis setelah pembayaran terkonfirmasi. Arahan tanda bahaya dan rujukan tidak pernah dikunci di balik pembayaran.
      </p>
    </main>
  );
}
