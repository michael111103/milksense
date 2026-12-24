import { NextResponse } from "next/server";
import { checkPassword, configured, COOKIE, sessionToken } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: "Admin belum dikonfigurasi." }, { status: 503 });
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  await new Promise((r) => setTimeout(r, 400));
  if (!password || !checkPassword(password)) return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, sessionToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
