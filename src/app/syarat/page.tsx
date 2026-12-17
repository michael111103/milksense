import { LegalPage } from "@/components/legal/LegalPage";

export const metadata = { title: "Syarat & Ketentuan" };

export default function Syarat() {
  return (
    <LegalPage
      title="Syarat & Ketentuan"
      updated="17 Desember 2026"
      sections={[
        ["Tentang MilkSense", "MilkSense adalah layanan dari forMama yang membantu Mama memahami kemungkinan penyebab produksi ASI yang dirasa kurang, berdasarkan jawaban yang Mama berikan."],
        ["Bukan diagnosis", "Hasil MilkSense adalah panduan. MilkSense tidak menggantikan diagnosis atau konsultasi tenaga kesehatan, tidak menjanjikan produksi ASI pasti naik, dan tidak memberikan resep obat."],
        ["Tanda bahaya", "Bila ada tanda bahaya pada Mama atau si kecil, MilkSense mengarahkan Mama ke tenaga kesehatan. Dalam keadaan darurat, segera hubungi 112 atau fasilitas kesehatan terdekat."],
        ["Pembayaran", "Pembayaran berlaku untuk 1 kali hasil assessment sesuai paket yang dipilih. Upgrade dari Booster Match ke Milk Supply Insight menggunakan jawaban sebelumnya."],
        ["Kontak", "Pertanyaan tentang layanan dapat disampaikan ke tim forMama melalui WhatsApp."],
      ]}
    />
  );
}
