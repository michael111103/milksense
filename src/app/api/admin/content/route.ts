import { NextResponse } from "next/server";
import { isAdmin, rpc } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const KEYS = ["questions", "rules", "ingredients", "products", "referrals"] as const;

export async function POST(req: Request) {
  if (!isAdmin()) return NextResponse.json({ error: "Sesi admin berakhir. Silakan masuk lagi." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { data?: Record<string, unknown>; note?: string } | null;
  const data = body?.data;
  if (!data || !KEYS.every((k) => Array.isArray(data[k]))) return NextResponse.json({ error: "Format konten tidak valid." }, { status: 400 });
  const clean: Record<string, unknown> = Object.fromEntries(KEYS.map((k) => [k, data[k]]));
  clean.combos = Array.isArray(data.combos) ? data.combos : [];
  if (JSON.stringify(clean).length > 900_000) return NextResponse.json({ error: "Konten terlalu besar." }, { status: 413 });
  try {
    const version = await rpc<number>("ms_save_content", { p_data: clean, p_note: String(body?.note ?? "").slice(0, 300) });
    return NextResponse.json({ ok: true, version });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Gagal menyimpan ke database." }, { status: 502 });
  }
}
