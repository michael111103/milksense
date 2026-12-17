"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Report } from "@/components/report/Report";
import { evaluate, triage, type Result } from "@/lib/engine";
import { loadSession, paidTier, type Session } from "@/lib/store";

export default function Hasil() {
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [r, setR] = useState<Result | null>(null);

  useEffect(() => {
    const cur = loadSession();
    if (!cur?.consent) return router.replace("/cek");
    // arahan tanda bahaya selalu terbuka; hasil lain hanya sampai paket yang sudah dibayar
    if (triage(cur.answers).level === "ok" && !cur.email) return router.replace("/cek");
    const t = paidTier(cur);
    setS({ ...cur, tier: t });
    setR(evaluate(cur.answers, t));
  }, [router]);

  if (!s || !r) return <div className="min-h-[100svh]" />;
  return <Report s={s} r={r} />;
}
