import Link from "next/link";
import { Logo } from "@/components/brand";
import { Arrow, Nav } from "@/components/landing/Nav";
import { SampleModal } from "@/components/landing/SampleModal";
import { Stage } from "@/components/landing/Stage";
import { Reveal } from "@/components/Reveal";
import { rupiah, TIERS } from "@/lib/tiers";

const WA = "https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya mau tanya tentang MilkSense.");


const PAINS = [
  { t: "Langsung beli ASI booster", d: "Padahal penyebabnya sering ada di frekuensi dan cara pengosongan payudara, bukan di kurangnya booster.", i: "bottle" },
  { t: "Info di grup saling bertentangan", d: "Yang berhasil untuk Mama lain belum tentu aman atau cocok untuk kondisi Mama.", i: "chat" },
  { t: "Takut ada yang terlewat", d: "Beberapa tanda pada Mama atau si kecil perlu diperiksa tenaga kesehatan, bukan ditangani sendiri.", i: "alert" },
] as const;

const STEPS = [
  ["Cek keamanan dulu", "Kami mulai dari tanda bahaya pada Mama dan si kecil. Bagian ini selalu gratis."],
  ["Jawab pertanyaan singkat", "Pertanyaannya menyesuaikan cara Mama menyusui: langsung, pumping, atau keduanya."],
  ["Terima hasil personal", "Kemungkinan penyebab, langkah yang bisa dicoba, dan bila aman, bahan aktif ASI booster beserta buktinya."],
];

const PERSONAS = [
  { tag: "Menyusu langsung", t: "Si kecil menyusu, tapi rasanya belum cukup", d: "Kami melihat frekuensi, pelekatan, rasa nyeri, dan tanda si kecil menelan.", get: ["Penilaian sesi menyusu", "Kapan perlu konselor laktasi"], tone: "bg-[#FFE8DC] text-[#9A3D2E]" },
  { tag: "Pumping", t: "Sudah rajin pumping, hasilnya segitu-segitu saja", d: "Jadwal, ukuran corong, kenyamanan, dan jenis pompa ikut diperiksa.", get: ["Cek ukuran corong", "Pola pumping yang realistis"], tone: "bg-[#DCE8F5] text-[#5B3E99]" },
  { tag: "Kombinasi", t: "Menyusu dan pumping, apalagi setelah kembali kerja", d: "Dua cara dinilai bersama supaya rencananya masuk akal untuk hari Mama.", get: ["Rencana menyusu & pumping", "Prioritas yang jelas"], tone: "bg-[#DCF0E4] text-[#2F6A49]" },
];

const FAQ = [
  ["Apakah MilkSense menggantikan konsultasi?", "Tidak. MilkSense membantu Mama memahami kondisi dan langkah awal. Bila ada tanda yang perlu diperiksa, kami mengarahkan Mama ke tenaga kesehatan."],
  ["Apakah pasti ada rekomendasi ASI booster?", "Tidak selalu. Rekomendasi hanya muncul bila aman untuk kondisi Mama. Kadang hasil terbaiknya adalah memperbaiki pengosongan payudara dulu."],
  ["Siapa yang menyusun pertanyaan dan aturannya?", "Tim klinis forMama. Setiap aturan dan data bahan aktif melewati review dan persetujuan sebelum dipakai."],
  ["Berapa lama prosesnya?", "Milk Check sekitar 3 menit. Paket yang lebih lengkap 5–20 menit, dan jawaban tersimpan otomatis kalau Mama perlu berhenti dulu."],
  ["Bagaimana dengan data saya?", "Data Mama dan si kecil diperlakukan sebagai data sensitif, hanya dipakai untuk menyusun hasil, dan bisa Mama hapus kapan saja."],
  ["Kalau upgrade, apakah mengulang dari awal?", "Tidak. Jawaban sebelumnya dipakai lagi, Mama cukup menjawab pertanyaan tambahannya."],
];

const TESTI_TOP = ["Selama ini saya pikir ASI saya memang sedikit. Ternyata jadwal pumping dan ukuran corongnya yang belum pas. Penjelasannya runtut, dan saya tahu harus mulai dari mana minggu ini.", "Mama Sari", "Pumping, bayi 2 bulan"] as const;
const TESTI = [
  ["Saya kira harus ganti booster terus. Ternyata masalahnya di jadwal pumping saya.", "Mama Rina", "Pumping, bayi 3 bulan"],
  ["Hasilnya jelas dan tidak menakut-nakuti. Saya jadi tahu kapan harus ke konselor.", "Mama Ayu", "Menyusu langsung"],
  ["Corong saya ternyata kekecilan. Setelah diganti, pumping tidak sakit lagi.", "Mama Dewi", "Kombinasi"],
];

const H2 = "font-sans text-[34px] font-medium leading-[1.08] tracking-[-0.035em] md:text-[52px]";

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <Nav />
      <SampleModal />

      {/* HERO */}
      <section className="relative px-5 pt-14 md:pt-20">
        <div className="mx-auto max-w-[980px] text-center">
          <h1 className="rise font-sans text-[40px] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-[56px] md:text-[76px]">
            Pahami kenapa <span className="milk-text">ASI terasa kurang</span>, sebelum beli booster.
          </h1>
          <p className="rise mx-auto mt-6 max-w-[620px] text-[17px] leading-relaxed text-ink-soft md:text-[19px]" style={{ animationDelay: "90ms" }}>
            MilkSense menanyakan cara Mama menyusui atau pumping, lalu menyusun kemungkinan penyebab, langkah yang bisa dicoba, dan bahan aktif yang aman untuk kondisi Mama.
          </p>
          <div className="rise mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center" style={{ animationDelay: "170ms" }}>
            <Link href="/cek" className="arrow-btn glass-teal inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full px-7 text-[16.5px] font-medium text-white sm:w-auto">
              Mulai Milk Check gratis <Arrow />
            </Link>
            <a href="/contoh" className="glass-clear inline-flex h-[54px] w-full items-center justify-center rounded-full px-7 text-[16.5px] font-medium sm:w-auto">
              Lihat contoh hasil
            </a>
          </div>
          <div className="rise mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:items-start sm:gap-3.5" style={{ animationDelay: "240ms" }}>
            <span className="flex shrink-0 -space-x-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <img key={n} src={`/avatars/${n}.webp`} alt="" width={96} height={96} className="h-12 w-12 rounded-full object-cover ring-[3px] ring-milk" />
              ))}
            </span>
            <span className="flex flex-col items-center sm:h-12 sm:items-start sm:justify-between sm:pt-0.5">
              <span className="flex gap-0.5 text-[#F2B43C]" aria-label="Bintang 5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <svg key={n} viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden><path d="m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8L10 1.8Z" /></svg>
                ))}
              </span>
              <span className="mt-1 text-[15px] font-medium leading-tight sm:mt-0"><span className="sm:hidden">1.000+ Mama sudah didampingi forMama</span><span className="hidden sm:inline">1.000+ Mama sudah didampingi konselor laktasi forMama</span></span>
            </span>
          </div>
        </div>

        <Reveal from="zoom" className="mx-auto mt-12 max-w-[1120px] md:mt-14">
          <Stage>
            <div className="px-[8%] pt-[4.5%]">
              {/* laptop berisi tampilan asli halaman hasil */}
              <div className="relative mx-auto max-w-[740px] [transform:translateZ(30px)]">
                <div className="glass-chip float absolute -left-[13%] top-[18%] z-10 hidden w-[200px] p-4 lg:block" aria-hidden>
                  <p className="flex items-center gap-2 text-[12.5px] text-white/75"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#7FE0C2]/25 text-[#9BF0D3]"><svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg></span>Cek tanda bahaya</p>
                  <p className="mt-1.5 text-[15px] font-semibold leading-snug text-white">Aman untuk lanjut</p>
                </div>
                <div className="glass-chip float absolute -right-[14%] top-[44%] z-10 hidden w-[220px] p-4 [animation-delay:-3s] lg:block" aria-hidden>
                  <p className="text-[12.5px] text-white/75">Faktor paling mungkin</p>
                  <p className="mt-1 text-[15px] font-semibold leading-snug text-white">Ukuran corong pompa belum pas</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#9BF0D3] to-[#FFC4A8]" /></div>
                </div>
                <div className="rounded-t-[14px] bg-[#10141F] p-[1.4%] pb-0 shadow-[0_40px_80px_-30px_rgba(60,30,40,0.55)] ring-1 ring-black/40 md:rounded-t-[22px]">
                  <div className="mx-auto mb-[0.8%] h-1 w-1 rounded-full bg-white/25" />
                  <div className="overflow-hidden rounded-t-[4px] bg-white md:rounded-t-[8px]">
                    <img
                      src="/hero-report.webp"
                      width={2400}
                      height={1433}
                      alt="Contoh halaman hasil MilkSense: ringkasan penyebab, kelengkapan data, dan daftar isi laporan"
                      className="block h-auto w-full"
                      fetchPriority="high"
                    />
                  </div>
                </div>
                <div className="relative mx-[-6%] h-[10px] rounded-b-[14px] bg-gradient-to-b from-[#D3D9E3] to-[#8E97A8] md:h-[16px] md:rounded-b-[22px]">
                  <span className="absolute left-1/2 top-0 h-[40%] w-[14%] -translate-x-1/2 rounded-b-lg bg-[#7A8396]" />
                </div>
              </div>
            </div>
          </Stage>
        </Reveal>
      </section>

      {/* MASALAH */}
      <section className="mx-auto max-w-[1180px] px-5 py-24 md:py-32">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <h2 className={H2}>Sering kali yang kurang bukan booster-nya, tapi pemahaman penyebabnya.</h2>
        </Reveal>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PAINS.map((p, i) => (
            <Reveal key={p.t} delay={i * 120} className="group rounded-[28px] border border-ink/[0.08] bg-white p-7 transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-35px_rgba(58,51,64,0.35)]">
              <PainIcon kind={p.i} />
              <h3 className="mt-6 font-sans text-[21px] font-medium tracking-[-0.02em]">{p.t}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CARA KERJA */}
      <section id="cara" className="scroll-mt-20 bg-cream/70">
        <div className="mx-auto max-w-[1180px] px-5 py-24 md:py-32">
          <Reveal className="mx-auto max-w-[700px] text-center">
            <h2 className={H2}>Tiga langkah, sekitar 3 menit untuk mulai</h2>
          </Reveal>
          <Reveal className="relative mt-16">
            <div className="absolute left-[16.6%] right-[16.6%] top-[46px] hidden h-[2px] overflow-hidden rounded-full bg-ink/10 md:block" aria-hidden>
              <div className="bar-fill h-full bg-gradient-to-r from-coral via-[#FF9F7A] to-[#8FB6E3]" />
            </div>
            <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="relative text-center">
                  <StepMark n={i + 1} />
                  <h3 className="mt-6 font-sans text-[21px] font-medium tracking-[-0.02em]">{t}</h3>
                  <p className="mx-auto mt-2 max-w-[300px] text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <div className="mt-14 text-center">
            <Link href="/cek" className="arrow-btn inline-flex h-[52px] items-center gap-2.5 rounded-full bg-ink px-7 text-[16px] font-medium text-white transition hover:bg-[#000000]">
              Mulai jawab pertanyaan <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* PERSONA */}
      <section className="mx-auto max-w-[1180px] px-5 py-24 md:py-32">
        <Reveal className="max-w-[720px]">
          <h2 className={H2}>Menyesuaikan cara Mama memberi ASI</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PERSONAS.map((p, i) => (
            <Reveal key={p.tag} delay={i * 120} className="flex flex-col rounded-[28px] border border-ink/[0.08] bg-white p-7">
              <div className="flex items-start justify-between gap-3">
                <img src={`/personas/${i + 1}.webp`} alt="" width={240} height={240} loading="lazy" className="h-[72px] w-[72px] rounded-2xl object-cover md:h-20 md:w-20" />
                <span className={`rounded-full px-3 py-1 text-[13px] font-medium ${p.tone}`}>{p.tag}</span>
              </div>
              <h3 className="mt-5 font-sans text-[22px] font-medium leading-snug tracking-[-0.02em]">{p.t}</h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink-soft">{p.d}</p>
              <ul className="mt-5 flex-1 space-y-2 border-t border-ink/[0.07] pt-5 text-[15px]">
                {p.get.map((g) => (
                  <li key={g} className="flex items-center gap-2.5"><Check /> {g}</li>
                ))}
              </ul>
              <Link href="/cek" className="arrow-btn mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/15 text-[15.5px] font-medium transition hover:border-ink hover:bg-ink hover:text-white">
                Mulai dari sini <Arrow />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SHOWCASE HASIL */}
      <section id="hasil" className="scroll-mt-16 px-3 md:px-5">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[32px] bg-[#0F1A2B] px-5 py-20 text-white md:rounded-[44px] md:px-12 md:py-28">
          <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#127C7A]/25 blur-[120px]" aria-hidden />
          <div className="pointer-events-none absolute -bottom-48 -right-40 h-[560px] w-[560px] rounded-full bg-[#5E8FC7]/25 blur-[130px]" aria-hidden />
          <Reveal className="relative mx-auto max-w-[760px] text-center">
            <h2 className={`${H2} text-white`}>Satu hasil yang jelas, dan setiap bagiannya bisa langsung dipakai</h2>
          </Reveal>

          <div className="relative mx-auto mt-14 grid max-w-[1040px] gap-4 md:grid-cols-2">
            <ShotTile title="Pertanyaan yang menyesuaikan Mama" sub="Cara menyusui menentukan pertanyaan berikutnya. Tersimpan otomatis." phone src="/shots/phone.webp" alt="Tampilan kartu pertanyaan MilkSense di HP" />
            <ShotTile title="Kemungkinan penyebab, diurutkan" sub="Yang paling berpengaruh di atas, lengkap dengan penjelasannya." src="/shots/faktor.webp" alt="Bagian kemungkinan penyebab di laporan MilkSense" />
            <ShotTile title="Ringkasan yang langsung dipahami" sub="Diawali cek keamanan. Bila ada tanda bahaya, Mama diarahkan ke tenaga kesehatan." src="/shots/ringkasan.webp" alt="Ringkasan hasil MilkSense dengan kelengkapan data dan tahapan Mama" />
            <ShotTile title="Pola menyusu & pumping" sub="Frekuensi Mama dibandingkan dengan anjuran 8–12 kali sehari." src="/shots/pola.webp" alt="Chart pola pumping di laporan MilkSense" />
            <ShotTile title="Bahan aktif yang aman untuk Mama" sub="Tingkat bukti, kelebihan, keterbatasan, dan kapan harus berhenti." src="/shots/booster.webp" alt="Kartu bahan aktif ASI booster di laporan MilkSense" />
            <ShotTile title="Rencana 7 hari" sub="Langkah harian yang konkret, lalu evaluasi di hari ke-7." src="/shots/tujuh.webp" alt="Rencana 7 hari di laporan MilkSense" />
          </div>

          <div className="relative mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/cek" className="arrow-btn inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-white px-7 text-[16px] font-medium text-ink transition hover:-translate-y-0.5 sm:w-auto">
              Mulai Milk Check <Arrow />
            </Link>
            <Link href="/contoh" className="arrow-btn inline-flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-white/40 px-7 text-[16px] font-medium text-white transition hover:border-white sm:w-auto">
              Lihat contoh hasil lengkap <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* PERBANDINGAN */}
      <section className="mx-auto max-w-[1180px] px-5 py-24 md:py-32">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <h2 className={H2}>Bedanya dengan mencoba-coba sendiri</h2>
        </Reveal>
        <Reveal className="mt-14 grid gap-4 md:grid-cols-3">
          {[
            { t: "Coba-coba booster", v: "Berminggu-minggu", w: 1, c: "bg-[#FF9F7A]", d: "Ganti merek, tunggu hasil, ganti lagi. Penyebab sebenarnya belum tentu tersentuh." },
            { t: "Tanya di grup", v: "Jawaban beragam", w: 0.62, c: "bg-[#F3B562]", d: "Banyak saran, tapi tidak melihat kondisi dan riwayat Mama secara utuh." },
            { t: "MilkSense", v: "± 3–20 menit", w: 0.12, c: "bg-[#7FCB9A]", d: "Pertanyaan terarah, aturan klinis forMama, dan hasil yang aman untuk kondisi Mama.", best: true },
          ].map((x) => (
            <div key={x.t} className={`relative rounded-[28px] p-7 ${x.best ? "bg-ink text-white" : "border border-ink/[0.08] bg-white"}`}>
              {x.best && <span className="absolute -top-3 right-6 rounded-full bg-[#8FB6E3] px-3 py-1 text-[12.5px] font-medium text-white">Disarankan</span>}
              <p className={`text-[15px] ${x.best ? "text-white/70" : "text-ink-soft"}`}>{x.t}</p>
              <p className="mt-1 font-sans text-[26px] font-medium tracking-[-0.025em]">{x.v}</p>
              <div className={`mt-4 h-2.5 overflow-hidden rounded-full ${x.best ? "bg-white/10" : "bg-ink/[0.07]"}`}>
                <div className={`bar-fill h-full rounded-full ${x.c}`} style={{ ["--w" as string]: x.w }} />
              </div>
              <p className={`mt-4 text-[15px] leading-relaxed ${x.best ? "text-white/70" : "text-ink-soft"}`}>{x.d}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* TESTIMONI */}
      <section className="bg-cream/70">
        <div className="mx-auto max-w-[1180px] px-5 py-24 md:py-32">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <h2 className={H2}>Yang dirasakan Mama setelah mencoba</h2>
            <p className="mt-4 text-[14px] text-ink-soft">Testimoni contoh untuk prototype, diganti setelah uji coba bersama Mama forMama.</p>
          </Reveal>
          <Reveal className="mt-12 rounded-[28px] bg-ink p-7 text-white md:p-9">
            <Stars />
            <p className="mt-5 font-sans text-[20px] leading-snug tracking-[-0.015em] md:text-[26px]">“{TESTI_TOP[0]}”</p>
            <Person n={TESTI_TOP[1]} s={TESTI_TOP[2]} dark />
          </Reveal>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {TESTI.map(([q, n, s], i) => (
              <Reveal key={n} delay={i * 120} className="flex flex-col justify-between rounded-[28px] border border-ink/[0.08] bg-white p-7">
                <div>
                  <Stars small />
                  <p className="mt-4 font-sans text-[19px] leading-snug tracking-[-0.015em]">“{q}”</p>
                </div>
                <Person n={n} s={s} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PAKET */}
      <section id="paket" className="mx-auto max-w-[1240px] scroll-mt-20 px-5 py-24 md:py-32">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <h2 className={H2}>Mulai gratis, lanjutkan bila perlu</h2>
          <p className="mt-4 text-[17px] text-ink-soft">Cek tanda bahaya dan arahan darurat selalu gratis.</p>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((t, i) => {
            const hot = t.id === "advanced";
            return (
              <Reveal key={t.id} delay={i * 90} className={`relative flex flex-col rounded-[28px] p-7 ${hot ? "bg-ink text-white shadow-[0_40px_80px_-40px_rgba(46,39,51,0.8)] lg:-translate-y-3" : "border border-ink/[0.08] bg-white"} ${t.soon ? "opacity-70" : ""}`}>
                {hot && <span className="absolute -top-3 left-7 rounded-full bg-coral px-3 py-1 text-[12.5px] font-medium text-white">Paling lengkap</span>}
                <p className={`text-[14px] ${hot ? "text-white/60" : "text-ink-soft"}`}>{t.tag}</p>
                <h3 className="mt-1 font-sans text-[22px] font-medium tracking-[-0.02em]">{t.name}</h3>
                <p className="mt-4 font-sans text-[36px] font-medium tracking-[-0.03em]">{rupiah(t.price)}</p>
                <p className={`text-[13.5px] ${hot ? "text-white/60" : "text-ink-soft"}`}>{t.duration}</p>
                <ul className="mt-6 flex-1 space-y-2.5 text-[14.5px] leading-snug">
                  {t.features.map((f) => (
                    <li key={f} className="flex gap-2.5"><Check light={hot} />{f}</li>
                  ))}
                </ul>
                {t.soon ? (
                  <span className={`mt-7 inline-flex h-12 items-center justify-center rounded-full border text-[15px] ${hot ? "border-white/20" : "border-ink/10 text-ink-soft"}`}>Segera hadir</span>
                ) : (
                  <Link href="/cek" className={`arrow-btn mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full text-[15.5px] font-medium transition ${hot ? "bg-coral text-white hover:bg-coral-deep" : "border border-ink/15 hover:border-ink hover:bg-ink hover:text-white"}`}>
                    {t.price === 0 ? "Mulai gratis" : `Mulai dari Milk Check`} <Arrow />
                  </Link>
                )}
              </Reveal>
            );
          })}
        </div>
        <p className="mt-6 text-center text-[14.5px] text-ink-soft">Sudah ambil Booster Match? Upgrade ke Milk Supply Insight cukup tambah Rp50.000, tanpa mengulang pertanyaan.</p>
      </section>

      {/* FAQ + BANTUAN */}
      <section id="faq" className="mx-auto grid max-w-[1180px] scroll-mt-20 gap-8 px-5 pb-24 md:grid-cols-[0.9fr_1.1fr] md:gap-14 md:pb-32">
        <Reveal>
          <h2 className={H2}>Masih ada pertanyaan?</h2>
          <div className="mt-8 rounded-[28px] bg-ink p-7 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-coral text-[15px] font-medium">fM</span>
              <span className="text-[15px] font-medium">Tim forMama</span>
            </div>
            <p className="mt-5 font-sans text-[21px] leading-snug tracking-[-0.015em]">Ragu harus mulai dari mana? Tanya langsung ke tim forMama.</p>
            <a href={WA} target="_blank" rel="noreferrer" className="arrow-btn mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-medium text-ink">Chat di WhatsApp <Arrow /></a>
          </div>
        </Reveal>
        <Reveal delay={120} className="space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-[20px] border border-ink/[0.08] bg-white px-6 transition-colors open:bg-white hover:border-ink/20">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-[16.5px] font-medium">
                {q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-milk transition-transform duration-300 group-open:rotate-180" aria-hidden>
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="m5 7.5 5 5 5-5" /></svg>
                </span>
              </summary>
              <p className="pb-6 pr-10 text-[15.5px] leading-relaxed text-ink-soft">{a}</p>
            </details>
          ))}
        </Reveal>
      </section>

      {/* CTA */}
      <section className="px-3 pb-10 md:px-5">
        <Reveal from="zoom" className="cta-mesh relative mx-auto max-w-[1320px] overflow-hidden rounded-[32px] px-6 py-20 text-center md:rounded-[44px] md:py-28">
          <span className="grain absolute inset-0 opacity-[0.2] mix-blend-overlay" aria-hidden />
          <h2 className="relative mx-auto max-w-[820px] font-sans text-[38px] font-medium leading-[1.04] tracking-[-0.04em] md:text-[64px]">Berhenti menebak. Mulai dari penyebab yang tepat.</h2>
          <p className="relative mx-auto mt-5 max-w-[520px] text-[17px] text-ink/75">Cek keamanan dan arahan awal gratis, sekitar 3 menit.</p>
          <Link href="/cek" className="arrow-btn relative mt-8 inline-flex h-[56px] items-center gap-2.5 rounded-full bg-ink px-8 text-[17px] font-medium text-white shadow-[0_18px_40px_-14px_rgba(46,39,51,0.7)] transition hover:-translate-y-0.5">
            Mulai Milk Check gratis <Arrow />
          </Link>
        </Reveal>
      </section>

      <footer className="mx-auto max-w-[1180px] px-5 pb-14 pt-16 md:pt-20">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:gap-16">
          <div className="max-w-[440px]">
            <p className="flex items-center gap-3">
              <Logo small />
              <span className="text-ink/25">/</span>
              <span className="text-[15px] font-medium">by forMama</span>
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">Pahami kenapa ASI terasa kurang, lalu ambil langkah yang tepat bersama konselor laktasi forMama.</p>
            <p className="mt-4 text-[13px] text-ink-soft/80">© 2026 MilkSense oleh forMama</p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-[15px] sm:gap-16">
            <div>
              <p className="text-[12.5px] font-medium tracking-[0.08em] text-ink-soft/80">BUTUH BANTUAN?</p>
              <a href={WA} target="_blank" rel="noreferrer" className="mt-3 block hover:text-coral-deep">WhatsApp +62 882-9771-4426</a>
              <a href="https://formamacare.com" className="mt-2 block hover:text-coral-deep">formamacare.com</a>
            </div>
            <div>
              <p className="text-[12.5px] font-medium tracking-[0.08em] text-ink-soft/80">LEGAL</p>
              <Link href="/syarat" className="mt-3 block hover:text-coral-deep">Syarat &amp; Ketentuan</Link>
              <Link href="/privasi" className="mt-2 block hover:text-coral-deep">Kebijakan Privasi</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/** Angka langkah dalam cincin yang terisi bertahap: 1/3, 2/3, penuh. */
function StepMark({ n }: { n: number }) {
  const R = 40;
  const C = 2 * Math.PI * R;
  const color = ["#127C7A", "#FF9F7A", "#A98BE6"][n - 1];
  return (
    <span className="relative mx-auto block h-[92px] w-[92px]">
      <span className="absolute inset-[10px] rounded-full bg-white shadow-[0_14px_30px_-16px_rgba(27,23,29,0.35)]" />
      <svg viewBox="0 0 92 92" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="46" cy="46" r={R} fill="none" stroke="rgba(27,23,29,0.08)" strokeWidth="3" />
        <circle cx="46" cy="46" r={R} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(C * n) / 3 - (n === 3 ? 0 : 1)} ${C}`} />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-sans text-[34px] font-light leading-none tracking-[-0.04em]">{n}</span>
      {(() => {
        const a = ((-90 + 120 * n) * Math.PI) / 180;
        return <span className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-[#EDF1F6]" style={{ background: color, left: 46 + R * Math.cos(a), top: 46 + R * Math.sin(a) }} />;
      })()}
    </span>
  );
}

function Stars({ small = false }: { small?: boolean }) {
  return (
    <span className="flex gap-0.5 text-[#F2B43C]" aria-label="Bintang 5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 20 20" className={small ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]"} fill="currentColor" aria-hidden><path d="m10 1.8 2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8L10 1.8Z" /></svg>
      ))}
    </span>
  );
}

function Person({ n, s, dark = false }: { n: string; s: string; dark?: boolean }) {
  return (
    <p className="mt-7 flex items-center gap-3">
      <span className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-medium ${dark ? "bg-white/15" : "bg-coral-wash text-coral-deep"}`}>{n.split(" ")[1][0]}</span>
      <span>
        <span className="block text-[15px] font-medium">{n}</span>
        <span className={`text-[13px] ${dark ? "text-white/60" : "text-ink-soft"}`}>{s}</span>
      </span>
    </p>
  );
}

function ShotTile({ title, sub, src, alt, phone = false }: { title: string; sub: string; src: string; alt: string; phone?: boolean }) {
  return (
    <Reveal className="flex flex-col overflow-hidden rounded-[26px] bg-[#1B2638] ring-1 ring-white/[0.07]">
      <div className="p-6 pb-0 md:p-8 md:pb-0">
        <h3 className="font-sans text-[21px] font-medium tracking-[-0.015em] md:text-[24px]">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-white/60">{sub}</p>
      </div>
      <div className="relative mt-6 h-[250px] overflow-hidden md:h-[300px]">
        {phone ? (
          <div className="mx-auto w-[210px] rounded-[34px] bg-[#0B090C] p-[7px] ring-1 ring-white/10 md:w-[230px]">
            <img src={src} alt={alt} width={600} height={1200} loading="lazy" className="block w-full rounded-[28px]" />
          </div>
        ) : (
          <div className="ml-6 h-full overflow-hidden rounded-tl-2xl bg-white pl-5 pt-5 md:ml-8 md:pl-6 md:pt-6">
            <img src={src} alt={alt} width={1000} height={640} loading="lazy" className="block w-[520px] max-w-none md:w-[560px]" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#1B2638]" />
      </div>
    </Reveal>
  );
}

function Check({ light = false }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-[18px] w-[18px] shrink-0 ${light ? "text-[#FFB596]" : "text-coral"}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

function PainIcon({ kind }: { kind: "bottle" | "chat" | "alert" }) {
  const bg = { bottle: "bg-[#FFE8DC] text-[#0B5C5B]", chat: "bg-[#DCE8F5] text-[#2F5D8C]", alert: "bg-[#FFF0CC] text-[#9A6A10]" }[kind];
  return (
    <span className={`grid h-14 w-14 place-items-center rounded-2xl transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${bg}`}>
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {kind === "bottle" && <path d="M9 2h6M10 2v3l-2 3v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V8l-2-3V2M8 12h8M8 16h8" />}
        {kind === "chat" && <path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm16 4h1a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1v3l-3-3h-4" />}
        {kind === "alert" && <path d="M12 3 2.5 20h19L12 3Zm0 6v5m0 3v.01" />}
      </svg>
    </span>
  );
}
