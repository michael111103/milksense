import Link from "next/link";
import { Disclaimer, Drop, Logo } from "@/components/brand";
import { rupiah, TIERS } from "@/lib/tiers";

const WA = "https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya mau tanya tentang MilkSense.");

const PAINS = [
  ["Langsung beli ASI booster", "Padahal penyebab ASI terasa kurang sering ada di cara dan frekuensi menyusu atau pumping, bukan di kurangnya booster."],
  ["Info di grup saling bertentangan", "Tiap Mama punya kondisi berbeda. Yang cocok untuk orang lain belum tentu aman atau cocok untuk Mama."],
  ["Takut ada yang terlewat", "Beberapa tanda pada Mama atau si kecil perlu diperiksa tenaga kesehatan dulu, bukan ditangani sendiri."],
];

const STEPS = [
  ["Cek keamanan dulu", "Kami mulai dari tanda bahaya pada Mama dan si kecil. Bagian ini selalu gratis."],
  ["Jawab pertanyaan singkat", "Pertanyaannya menyesuaikan cara Mama menyusui: langsung, pumping, atau keduanya."],
  ["Terima hasil personal", "Kemungkinan faktor penyebab, langkah yang bisa dicoba, dan bila sesuai, bahan aktif ASI booster beserta buktinya."],
];

const FAQ = [
  ["Apakah MilkSense menggantikan konsultasi?", "Tidak. MilkSense membantu Mama memahami kondisi dan langkah awal. Bila ada tanda yang perlu diperiksa, kami akan mengarahkan Mama ke tenaga kesehatan."],
  ["Apakah pasti ada rekomendasi ASI booster?", "Tidak selalu. Rekomendasi hanya muncul bila aman untuk kondisi Mama. Kadang hasil terbaiknya adalah memperbaiki cara pengosongan payudara dulu, atau berkonsultasi lebih dulu."],
  ["Siapa yang menyusun pertanyaan dan aturannya?", "Tim klinis forMama. Setiap aturan dan data bahan aktif melalui review dan persetujuan sebelum dipakai."],
  ["Bagaimana dengan data saya?", "Data Mama dan si kecil diperlakukan sebagai data sensitif, hanya dipakai untuk membuat hasil, dan bisa Mama hapus kapan saja."],
  ["Kalau saya upgrade, apakah harus mengulang dari awal?", "Tidak. Jawaban sebelumnya dipakai lagi, Mama cukup menjawab pertanyaan tambahannya."],
];

export default function Home() {
  return (
    <main>
      <header className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-5">
        <Logo />
        <Link href="/cek" className="hidden text-[15px] font-medium text-coral-deep hover:underline sm:block">Mulai Milk Check</Link>
      </header>

      {/* HERO */}
      <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-5 pb-16 pt-6 md:grid-cols-[1.1fr_1fr] md:pb-24 md:pt-12">
        <div className="rise">
          <h1 className="text-[40px] leading-[1.08] md:text-[60px]">
            Sebelum beli ASI booster, pahami dulu kenapa ASI terasa kurang.
          </h1>
          <p className="mt-6 max-w-[520px] text-[18px] leading-relaxed text-ink-soft">
            Jawab pertanyaan singkat seputar cara Mama menyusui. MilkSense membantu melihat kemungkinan penyebabnya, langkah yang bisa dicoba, dan bahan aktif yang aman untuk kondisi Mama.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/cek" className="btn-primary px-8">Mulai Milk Check gratis</Link>
            <span className="text-[14px] text-ink-soft">± 3 menit, tanpa daftar dulu</span>
          </div>
        </div>
        {/* pratinjau hasil */}
        <div className="rise relative mx-auto w-full max-w-[420px]" style={{ animationDelay: "120ms" }}>
          <div className="absolute -right-4 -top-6 h-40 w-40 rounded-full bg-coral-soft/70 blur-2xl" aria-hidden />
          <div className="card relative p-6 shadow-[0_20px_60px_-30px_rgba(58,51,64,0.35)]">
            <p className="text-[13px] text-ink-soft">Hasil untuk Mama Dina · pumping</p>
            <p className="mt-3 font-serif text-[24px] leading-tight">3 hal yang paling mungkin berpengaruh</p>
            <ol className="mt-5 space-y-3">
              {[
                ["Frekuensi pumping belum optimal", "Prioritas pertama"],
                ["Ukuran corong perlu dicek", "Bisa dicoba minggu ini"],
                ["Obat KB berestrogen", "Diskusikan dengan dokter"],
              ].map(([t, s], i) => (
                <li key={t} className="flex gap-3 rounded-2xl bg-milk p-3">
                  <Drop className="mt-0.5 h-6 w-5 shrink-0" level={1 - i * 0.3} />
                  <span>
                    <span className="block text-[15.5px] font-medium">{t}</span>
                    <span className="text-[13.5px] text-ink-soft">{s}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-5 rounded-2xl border border-sage bg-sage/40 p-3 text-[14px] text-sage-deep">
              Bahan aktif yang sesuai: daun kelor (bukti rendah–sedang)
            </div>
          </div>
        </div>
      </section>

      {/* MASALAH */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[1120px] px-5 py-16 md:py-24">
          <h2 className="max-w-[640px] text-[30px] leading-tight md:text-[40px]">Banyak Mama yang mengalami hal ini</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PAINS.map(([t, d]) => (
              <div key={t} className="card p-6">
                <h3 className="text-[21px] leading-snug">{t}</h3>
                <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARA KERJA */}
      <section className="mx-auto max-w-[1120px] px-5 py-16 md:py-24">
        <h2 className="text-[30px] leading-tight md:text-[40px]">Cara kerjanya</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <span className="font-serif text-[44px] leading-none text-coral">{i + 1}</span>
              <h3 className="mt-3 text-[22px]">{t}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 max-w-[680px] rounded-2xl bg-sky/60 p-5 text-[15.5px] leading-relaxed text-sky-deep">
          Pertanyaan, aturan keamanan, dan data bahan aktif dikurasi tim klinis forMama. AI hanya membantu menjelaskan hasilnya dengan bahasa yang mudah dipahami, tidak mengubah hasil dan tidak mengarang klaim.
        </p>
      </section>

      {/* COCOK UNTUK */}
      <section className="bg-coral-wash">
        <div className="mx-auto max-w-[1120px] px-5 py-16 md:py-24">
          <h2 className="text-[30px] leading-tight md:text-[40px]">Untuk setiap cara menyusui</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              ["Menyusu langsung", "Frekuensi, pelekatan, nyeri, dan tanda si kecil mendapat cukup ASI."],
              ["Exclusive pumping", "Jadwal pumping, ukuran corong, kenyamanan, dan performa pompa."],
              ["Kombinasi", "Dua-duanya dinilai, supaya rencana Mama realistis dijalani."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[22px] bg-white/80 p-6">
                <h3 className="text-[21px]">{t}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PAKET */}
      <section className="mx-auto max-w-[1120px] px-5 py-16 md:py-24" id="paket">
        <h2 className="text-[30px] leading-tight md:text-[40px]">Pilih sesuai kebutuhan Mama</h2>
        <p className="mt-3 max-w-[620px] text-[16px] text-ink-soft">Cek tanda bahaya dan arahan darurat selalu gratis di semua paket.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((t) => (
            <div key={t.id} className={`card flex flex-col p-6 ${t.id === "advanced" ? "border-coral ring-2 ring-coral/30" : ""} ${t.soon ? "opacity-70" : ""}`}>
              <p className="text-[14px] text-ink-soft">{t.tag}</p>
              <h3 className="mt-1 text-[22px] leading-tight">{t.name}</h3>
              <p className="mt-3 font-serif text-[28px]">{rupiah(t.price)}</p>
              <p className="text-[13.5px] text-ink-soft">{t.duration}</p>
              <ul className="mt-5 flex-1 space-y-2 text-[14.5px] leading-snug">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                    {f}
                  </li>
                ))}
              </ul>
              {t.soon ? (
                <span className="mt-6 text-center text-[14px] text-ink-soft">Segera hadir</span>
              ) : (
                <Link href="/cek" className={`mt-6 ${t.id === "advanced" ? "btn-primary" : "btn-ghost"}`}>{t.id === "free" ? "Mulai gratis" : "Mulai dari Milk Check"}</Link>
              )}
            </div>
          ))}
        </div>
        <p className="mt-6 text-[14px] text-ink-soft">Sudah ambil Booster Match? Upgrade ke Milk Supply Insight cukup tambah Rp50.000, tanpa mengulang pertanyaan.</p>
      </section>

      {/* FAQ */}
      <section className="bg-cream">
        <div className="mx-auto max-w-[820px] px-5 py-16 md:py-24">
          <h2 className="text-[30px] leading-tight md:text-[40px]">Pertanyaan yang sering muncul</h2>
          <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {q}
                  <span className="text-[22px] text-coral transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[15.5px] leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* BANTUAN */}
      <section className="mx-auto max-w-[1120px] px-5 py-16 text-center md:py-20">
        <h2 className="text-[28px] md:text-[34px]">Masih ragu? Tanya tim forMama</h2>
        <a href={WA} target="_blank" rel="noreferrer" className="btn-ghost mt-6">Chat via WhatsApp</a>
      </section>

      <footer className="border-t border-ink/10">
        <div className="mx-auto grid max-w-[1120px] gap-6 px-5 py-10 md:grid-cols-[1fr_2fr]">
          <Logo small />
          <Disclaimer />
        </div>
      </footer>
    </main>
  );
}
