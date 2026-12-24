import { NextResponse } from "next/server";
import { configured, isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: isAdmin(), configured: configured() });
}
