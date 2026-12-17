"use client";

import type { Answers, Tier } from "./bank";

/** Save/resume prototype: disimpan di perangkat. Versi produksi menyimpan ke database per akun. */
export type Session = { consent: boolean; answers: Answers; tier: Tier; paid: Tier[]; step: number; startedAt: string; updatedAt: string };
const KEY = "milksense.session.v1";

export const emptySession = (): Session => ({ consent: false, answers: {}, tier: "free", paid: [], step: 0, startedAt: new Date().toISOString(), updatedAt: new Date().toISOString() });

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
export function saveSession(s: Session) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...s, updatedAt: new Date().toISOString() }));
  } catch {
    /* penyimpanan tidak tersedia */
  }
}
export function clearSession() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* */
  }
}
