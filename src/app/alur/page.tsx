import Link from "next/link";
import { Logo } from "@/components/brand";

export const metadata = { title: "Alur, wireframe & skema" };

const FLOW: { n: string; t: string; d: string; tone: string; branch?: string }[] = [
  { n: "01", t: "Onboarding", d: "Persetujuan data, batasan layanan, usia si kecil, tujuan Mama", tone: "bg-white" },
  { n: "02", t: "Safety screening", d: "Tanda bahaya ibu & bayi. Selalu gratis.", tone: "bg-alert-wash", branch: "Ada tanda bahaya → arahan darurat / periksa 24 jam, jalur booster dihentikan" },
  { n: "03", t: "Cara menyusui", d: "DBF, pumping, atau kombinasi. Pertanyaan berikutnya bercabang.", tone: "bg-white" },
  { n: "04", t: "Feeding assessment", d: "DBF: frekuensi, nyeri, menelan, durasi. Pumping: frekuensi, corong, kenyamanan, hasil pumping, pompa.", tone: "bg-white" },
  { n: "—", t: "Pilih paket", d: "Milk Check gratis selesai. Lanjut Booster Match / Milk Supply Insight. Jawaban dipakai lagi.", tone: "bg-coral-wash" },
  { n: "05", t: "Riwayat Mama", d: "Obat, alergi, suplemen (Basic). Kehamilan, persalinan, hormonal, payudara, riwayat menyusui sebelumnya (Advanced).", tone: "bg-white" },
  { n: "—", t: "Email & cek terakhir", d: "Email wajib (dengan saran salah ketik), review jawaban terkunci dengan tombol Edit.", tone: "bg-white" },
  { n: "—", t: "Pembayaran", d: "Tiga pernyataan wajib dicentang, lalu payment gateway (QRIS, VA, e-wallet). Hasil terbuka setelah pembayaran terkonfirmasi.", tone: "bg-coral-wash" },
  { n: "06", t: "Ringkasan assessment", d: "Faktor yang berkontribusi, info yang belum cukup, prioritas, evaluasi lanjutan.", tone: "bg-white" },
  { n: "07", t: "Galactagogue matching", d: "Hanya bila aman. Kontraindikasi dikeluarkan. Boleh 'belum ada yang sesuai'.", tone: "bg-sage/50" },
  { n: "08", t: "Laporan personal", d: "Action plan, referensi, rujukan, PDF (Advanced), masukan.", tone: "bg-white" },
];

const SCREENS: { t: string; href: string; rows: string[] }[] = [
  { t: "Landing", href: "/", rows: ["Judul + tombol mulai", "Pratinjau hasil", "Masalah yang sering dialami", "Cara kerja 3 langkah", "Paket & harga", "FAQ + WhatsApp"] },
  { t: "Persetujuan", href: "/cek", rows: ["Penjelasan batasan", "Centang 1: bukan pengganti konsultasi", "Centang 2: persetujuan data", "Tombol mulai"] },
  { t: "Kartu pertanyaan", href: "/cek", rows: ["Progres (tetes susu) + modul", "Pertanyaan", "Pilihan jawaban", "Kembali · tersimpan otomatis"] },
  { t: "Tanda bahaya", href: "/cek", rows: ["Arahan sesuai urgensi", "Alasan yang terdeteksi", "Telepon 112", "Hubungi forMama"] },
  { t: "Pilih paket", href: "/paket", rows: ["Hasil gratis tersedia", "Booster Match Rp49.000", "Milk Supply Insight Rp99.000", "Pembayaran"] },
  { t: "Hasil", href: "/hasil", rows: ["Faktor yang berpengaruh", "Langkah yang bisa dimulai", "Bahan aktif + bukti + efek samping", "Produk (menyusul)", "Rujukan, PDF, masukan"] },
  { t: "Admin", href: "/admin", rows: ["Ringkasan", "Pertanyaan & percabangan", "Aturan klinis", "Bahan aktif & produk", "Persetujuan, versi, rollback"] },
];

const TABLES: [string, string, string][] = [
  ["questions", "Bank pertanyaan", "id, modul, pertanyaan, tipe jawaban, pilihan (+flag klinis), percabangan, paket minimal, status, versi"],
  ["clinical_rules", "Aturan klinis", "id, kondisi, prioritas, aksi (darurat/faktor/kontraindikasi/rujukan), alasan, sumber, reviewer, status persetujuan, versi"],
  ["ingredients", "Bahan aktif", "nama & sinonim, formulasi, populasi penelitian, hasil, tingkat bukti, dosis diteliti (internal), efek samping, kontraindikasi, interaksi, keamanan ibu/bayi, referensi, tanggal review"],
  ["products", "Produk", "merek, nama, asal, komposisi per sajian, jenis registrasi (BPOM / izin negara asal), nomor, verifikasi label"],
  ["content_versions", "Versi & persetujuan", "entitas, versi, isi, status (review/disetujui/ditolak/dikembalikan), pengaju, reviewer, waktu"],
  ["profiles", "Pengguna", "persetujuan data, permintaan hapus data"],
  ["assessments", "Assessment", "paket, status, jawaban, email penerima hasil, paket terbayar, hasil safety, hasil, versi aturan yang dipakai, file PDF, posisi lanjut (save/resume)"],
  ["payments", "Pembayaran", "jenis (basic/advanced/upgrade), jumlah, status, referensi penyedia"],
  ["feedback", "Masukan", "rating kejelasan, komentar"],
  ["audit_log", "Jejak audit", "siapa melakukan apa, kapan"],
  ["admins", "Akses admin", "email, peran (owner / reviewer klinis / editor)"],
];

export default function Alur() {
  return (
    <main className="mx-auto max-w-[1040px] px-5 pb-20 pt-5">
      <Logo small />
      <header className="mt-10">
        <h1 className="text-[34px] leading-tight md:text-[44px]">Alur pengguna, wireframe & skema database</h1>
        <p className="mt-3 max-w-[680px] text-[16px] leading-relaxed text-ink-soft">
          Ringkasan tahap Discovery & UX MilkSense. Semua layar di bawah bisa langsung dicoba lewat prototype.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/cek" className="btn-primary">Coba alur pengguna</Link>
          <Link href="/admin" className="btn-ghost">Buka admin</Link>
        </div>
      </header>

      <section className="mt-14">
        <h2 className="text-[26px]">1. Alur pengguna</h2>
        <ol className="mt-6 space-y-3">
          {FLOW.map((f) => (
            <li key={f.t} className={`rounded-2xl border border-ink/10 p-4 ${f.tone}`}>
              <div className="flex gap-4">
                <span className="w-8 shrink-0 font-serif text-[20px] text-coral">{f.n}</span>
                <div>
                  <p className="text-[17px] font-medium">{f.t}</p>
                  <p className="text-[15px] text-ink-soft">{f.d}</p>
                  {f.branch && <p className="mt-2 text-[14px] font-medium text-alert">↳ {f.branch}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-[14.5px] text-ink-soft">Rule engine menentukan safety, faktor, eligibility, kontraindikasi, dan rujukan. AI hanya menjelaskan hasil yang sudah diizinkan aturan, dan bila AI gagal, template klinis dipakai.</p>
      </section>

      <section className="mt-14">
        <h2 className="text-[26px]">2. Wireframe layar utama</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SCREENS.map((s) => (
            <Link key={s.t} href={s.href} className="group block">
              <div className="mx-auto aspect-[9/16] w-full max-w-[220px] rounded-[26px] border-2 border-ink/20 bg-white p-3 transition group-hover:border-coral">
                <div className="mx-auto h-1.5 w-12 rounded-full bg-ink/15" />
                <div className="mt-4 space-y-2">
                  {s.rows.map((r, i) => (
                    <div key={r} className={`rounded-lg border border-dashed border-ink/25 px-2 py-2 text-[11.5px] leading-tight text-ink-soft ${i === 0 ? "bg-cream" : ""}`}>{r}</div>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-center text-[15px] font-medium group-hover:text-coral-deep">{s.t}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-[26px]">3. Skema database</h2>
        <p className="mt-2 max-w-[680px] text-[15px] text-ink-soft">Data Mama dan si kecil diperlakukan sebagai data sensitif: akses dibatasi per peran, tidak ada akses publik, dan setiap perubahan konten klinis tercatat versinya.</p>
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[14.5px]">
            <thead className="border-b border-ink/10 text-[13px] text-ink-soft"><tr><th className="px-4 py-3">Tabel</th><th className="px-4 py-3">Isi</th><th className="px-4 py-3">Kolom utama</th></tr></thead>
            <tbody>
              {TABLES.map(([t, l, c]) => (
                <tr key={t} className="border-b border-ink/5 align-top last:border-0">
                  <td className="px-4 py-3 font-mono text-[13px]">{t}</td>
                  <td className="px-4 py-3 font-medium">{l}</td>
                  <td className="px-4 py-3 text-ink-soft">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-14 rounded-[22px] bg-cream p-6">
        <h2 className="text-[24px]">Yang dibutuhkan dari tim forMama</h2>
        <p className="mt-2 text-[15.5px] leading-relaxed">Decision tree, question bank, safety rules, dan database bahan aktif final. Pertanyaan dan data di prototype ini masih contoh dan akan diganti dengan konten klinis dari forMama.</p>
      </section>
    </main>
  );
}
