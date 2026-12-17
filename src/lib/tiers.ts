import type { Tier } from "./bank";

export const TIERS: { id: Tier | "premium"; name: string; tag: string; price: number; duration: string; features: string[]; soon?: boolean }[] = [
  {
    id: "free",
    name: "Milk Check",
    tag: "Gratis",
    price: 0,
    duration: "± 3 menit",
    features: ["Cek tanda bahaya ibu & bayi", "Screening awal DBF/pumping", "Arahan langkah berikutnya"],
  },
  {
    id: "basic",
    name: "Booster Match",
    tag: "Basic",
    price: 49000,
    duration: "5–10 menit",
    features: ["Semua isi Milk Check", "Assessment DBF/pumping singkat", "Riwayat penting: obat, alergi, kontraindikasi", "Hingga 3 bahan aktif yang sesuai, lengkap dengan bukti, kelebihan, kekurangan & efek samping"],
  },
  {
    id: "advanced",
    name: "Milk Supply Insight",
    tag: "Advanced",
    price: 99000,
    duration: "15–20 menit",
    features: ["Semua isi Booster Match", "Assessment DBF/pumping lengkap", "Riwayat kehamilan, persalinan, hormonal & payudara", "Kemungkinan faktor penyebab & action plan personal", "Laporan PDF & rujukan"],
  },
  {
    id: "premium",
    name: "Milk Supply Journey",
    tag: "Premium",
    price: 199000,
    duration: "14 hari",
    soon: true,
    features: ["Semua isi Milk Supply Insight", "Pendampingan AI 14 hari & daily tracker", "Reassessment hari ke-7 dan ke-14"],
  },
];

export const rupiah = (n: number) => (n === 0 ? "Gratis" : `Rp${n.toLocaleString("id-ID")}`);
export const tierName = (t: Tier) => TIERS.find((x) => x.id === t)!.name;
