/** Validasi email & saran salah ketik ("gmail.co" → "gmail.com"). */
const DOMAINS = ["gmail.com", "yahoo.com", "yahoo.co.id", "ymail.com", "hotmail.com", "outlook.com", "outlook.co.id", "live.com", "icloud.com", "me.com", "proton.me"];

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

function dist(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : Infinity);
  return d[a.length][b.length];
}

export function suggestEmail(raw: string): string | null {
  const v = raw.trim().toLowerCase().replace(/\s/g, "");
  const at = v.lastIndexOf("@");
  if (at < 1) {
    // "namagmail.com" → "nama@gmail.com"
    for (const d of DOMAINS) if (v.endsWith(d) && v.length > d.length) return `${v.slice(0, -d.length)}@${d}`;
    return null;
  }
  const user = v.slice(0, at);
  const dom = v.slice(at + 1);
  if (!dom || DOMAINS.includes(dom)) return null;
  // "gmail" / "gmail." → gmail.com
  const bare = dom.replace(/\.$/, "");
  const byName = DOMAINS.find((d) => d.split(".")[0] === bare);
  if (byName) return `${user}@${byName}`;
  let best: string | null = null;
  let bestD = 3;
  for (const d of DOMAINS) {
    const k = dist(dom, d);
    if (k < bestD) {
      bestD = k;
      best = d;
    }
  }
  return best && bestD <= 2 ? `${user}@${best}` : null;
}
