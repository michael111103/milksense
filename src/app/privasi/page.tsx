import { LegalPage } from "@/components/legal/LegalPage";

export const metadata = { title: "Kebijakan Privasi" };

export default function Privasi() {
  return (
    <LegalPage
      title="Kebijakan Privasi"
      updated="17 Desember 2026"
      sections={[
        ["Data yang kami kumpulkan", "Jawaban assessment tentang Mama dan si kecil, serta email untuk mengirim hasil. Kami hanya meminta data yang dibutuhkan untuk menyusun hasil."],
        ["Data sensitif", "Data kesehatan Mama dan si kecil diperlakukan sebagai data sensitif: dienkripsi, diakses terbatas sesuai peran, dan setiap akses tercatat."],
        ["Penggunaan data", "Data dipakai untuk menyusun hasil dan meningkatkan kualitas layanan. Data kesehatan tidak dibagikan ke platform iklan."],
        ["Hak Mama", "Mama dapat meminta salinan atau penghapusan data kapan saja, termasuk lewat tombol Hapus data di halaman hasil."],
        ["Dasar hukum", "Pengelolaan data mengikuti Undang-Undang Pelindungan Data Pribadi Indonesia."],
      ]}
    />
  );
}
