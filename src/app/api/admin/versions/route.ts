import { NextResponse } from "next/server";
import { isAdmin, rpc } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAdmin()) return NextResponse.json({ error: "Sesi admin berakhir." }, { status: 401 });
  const v = new URL(req.url).searchParams.get("v");
  try {
    if (v) return NextResponse.json({ data: await rpc("ms_get_version", { p_version: Number(v) }) });
    return NextResponse.json({ versions: await rpc("ms_list_versions", {}) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Gagal membaca riwayat versi." }, { status: 502 });
  }
}
