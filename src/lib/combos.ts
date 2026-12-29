/**
 * Aturan kombinasi jawaban: flag menyala bila SEMUA syarat terpenuhi.
 * Contoh: usia 2–3 hari DAN BAK kurang dari 2 kali → tanda bahaya.
 */
import type { Cond } from "./bank";
export { condFn } from "./bank";

export type Combo = { id: string; when: Cond[]; flag: string; label: string; advice?: string };
export const COMBOS: Combo[] = [];
