import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "ms_admin";
const PASS = process.env.ADMIN_PASSWORD ?? "";
const SECRET = process.env.MS_ADMIN_SECRET ?? "";
export const configured = () => Boolean(PASS && SECRET && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const token = () => createHmac("sha256", SECRET).update(`ms-admin:${PASS}`).digest("hex");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const checkPassword = (p: string) => configured() && same(p, PASS);
export const sessionToken = token;
export const isAdmin = () => configured() && same(cookies().get(COOKIE)?.value ?? "", token());

/** panggil fungsi database khusus admin (dilindungi rahasia server) */
export async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: SECRET, ...args }),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`rpc ${fn} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json() as Promise<T>;
}
