"use client";

import type { Answers, Tier } from "./bank";

/** Save/resume prototype: disimpan di perangkat. Versi produksi menyimpan ke database per akun. */
export type Session = {
  consent: boolean;
  answers: Answers;
  /** paket yang dipilih (menentukan pertanyaan); belum tentu sudah dibayar */
  tier: Tier;
  paid: Tier[];
  /** Mama sudah melewati halaman pilih paket */
  planChosen?: boolean;
  email?: string;
  step: number;
  startedAt: string;
  updatedAt: string;
};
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

/** paket tertinggi yang benar-benar sudah dibayar (hasil hanya dibuka sampai paket ini) */
export function paidTier(s: Session): Tier {
  return s.paid.includes("advanced") ? "advanced" : s.paid.includes("basic") ? "basic" : "free";
}
