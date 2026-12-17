import Link from "next/link";
import { Drop, Logo } from "@/components/brand";
import { Glow } from "@/components/landing/Glow";
import { Arrow, Nav } from "@/components/landing/Nav";
import { PhoneDemo } from "@/components/landing/PhoneDemo";
import { Stage } from "@/components/landing/Stage";
import { Reveal } from "@/components/Reveal";
import { rupiah, TIERS } from "@/lib/tiers";

const WA = "https://wa.me/6288297714426?text=" + encodeURIComponent("Halo forMama, saya mau tanya tentang MilkSense.");

const CONCERNS = ["ASI terasa seret", "Hasil pumping sedikit", "Si kecil cepat lapar lagi", "Puting lecet saat menyusu", "Bingung pilih ASI booster", "Payudara terasa kosong", "Kembali kerja, ASI menurun", "Si kecil rewel saat menyusu"];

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
  { tag: "Menyusu langsung", t: "Si kecil menyusu, tapi rasanya belum cukup", d: "Kami melihat frekuensi, pelekatan, rasa nyeri, dan tanda si kecil menelan.", get: ["Penilaian sesi menyusu", "Kapan perlu konselor laktasi"], tone: "bg-[#FFE1D3] text-[#9A3D2E]" },
  { tag: "Pumping", t: "Sudah rajin pumping, hasilnya segitu-segitu saja", d: "Jadwal, ukuran corong, kenyamanan, dan jenis pompa ikut diperiksa.", get: ["Cek ukuran corong", "Pola pumping yang realistis"], tone: "bg-[#EADFFB] text-[#5B3E99]" },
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

      {/* HERO */}
      <section className="relative px-5 pt-14 md:pt-20">
        <div className="mx-auto max-w-[980px] text-center">
          <h1 className="rise font-sans text-[42px] font-medium leading-[1.02] tracking-[-0.045em] sm:text-[58px] md:text-[80px]">
            Pahami kenapa <span className="milk-text">ASI terasa kurang</span>, sebelum beli booster.
          </h1>
          <p className="rise mx-auto mt-6 max-w-[620px] text-[17px] leading-relaxed text-ink-soft md:text-[19px]" style={{ animationDelay: "90ms" }}>
            MilkSense menanyakan cara Mama menyusui atau pumping, lalu menyusun kemungkinan penyebab, langkah yang bisa dicoba, dan bahan aktif yang aman untuk kondisi Mama.
          </p>
          <div className="rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "170ms" }}>
            <Link href="/cek" className="arrow-btn inline-flex h-[54px] items-center gap-2.5 rounded-full bg-ink px-7 text-[16.5px] font-medium text-white shadow-[0_14px_30px_-12px_rgba(46,39,51,0.7)] transition hover:-translate-y-0.5 hover:bg-[#1E1823]">
              Mulai Milk Check gratis <Arrow />
            </Link>
            <a href="/contoh" className="inline-flex h-[54px] items-center rounded-full border border-ink/15 bg-white/70 px-7 text-[16.5px] font-medium backdrop-blur transition hover:border-ink/30">
              Lihat contoh hasil
            </a>
          </div>
          <p className="rise mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[14px] text-ink-soft" style={{ animationDelay: "240ms" }}>
            {["± 3 menit", "Tanpa daftar dulu", "Dikurasi tim klinis forMama"].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5"><Check /> {t}</span>
            ))}
          </p>
        </div>

        <Reveal from="zoom" className="mx-auto mt-12 max-w-[1240px] md:mt-16">
          <Stage>
            <div className="relative px-4 pb-0 pt-10 md:pt-16">
              {/* kartu melayang */}
              <FloatCard className="left-[6%] top-[14%] hidden lg:block" r="-4deg" delay="0s">
                <p className="text-[12px] text-ink-soft">Cek keamanan</p>
                <p className="mt-1 flex items-center gap-2 text-[15px] font-medium"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#DCEBD9] text-[11px] text-sage-deep">✓</span>Tidak ada tanda bahaya</p>
              </FloatCard>
              <FloatCard className="left-[9%] top-[52%] hidden lg:block" r="3deg" delay="-2s">
                <p className="text-[12px] text-ink-soft">Faktor paling berpengaruh</p>
                <p className="mt-1 text-[15px] font-medium">Frekuensi pumping</p>
                <div className="mt-2.5 h-1.5 w-44 overflow-hidden rounded-full bg-ink/10"><div className="h-full w-[82%] rounded-full bg-coral" /></div>
              </FloatCard>
              <FloatCard className="right-[7%] top-[18%] hidden lg:block" r="4deg" delay="-1s">
                <p className="text-[12px] text-ink-soft">Bahan aktif yang aman</p>
                <p className="mt-1 text-[15px] font-medium">Daun kelor</p>
                <span className="mt-2 inline-block rounded-full bg-[#E4EEDF] px-2.5 py-0.5 text-[11.5px] font-medium text-sage-deep">Bukti rendah–sedang</span>
              </FloatCard>
              <FloatCard className="right-[10%] top-[56%] hidden lg:block" r="-3deg" delay="-3s">
                <p className="text-[12px] text-ink-soft">Tidak disarankan</p>
                <p className="mt-1 text-[15px] font-medium text-ink-soft line-through decoration-coral/70 decoration-2">Fenugreek</p>
                <p className="text-[12px] text-ink-soft">Riwayat alergi kacang</p>
              </FloatCard>

              <div className="translate-y-6 [transform:translateZ(40px)] md:translate-y-10">
                <PhoneDemo />
              </div>
            </div>
          </Stage>
        </Reveal>
      </section>

      {/* KELUHAN */}
      <section className="marquee-wrap mt-16 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] md:mt-24" aria-label="Keluhan yang sering dialami">
        <div className="marquee gap-3">
          {[...CONCERNS, ...CONCERNS].map((c, i) => (
            <span key={i} className="flex shrink-0 items-center gap-2.5 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-[15px] text-ink-soft">
              <Drop className="h-4 w-3" level={((i % 4) + 1) / 4} />
              {c}
            </span>
          ))}
        </div>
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
            <div className="absolute left-[16.6%] right-[16.6%] top-[34px] hidden h-[2px] overflow-hidden rounded-full bg-ink/10 md:block" aria-hidden>
              <div className="bar-fill h-full bg-gradient-to-r from-coral via-[#F08BA6] to-[#B795E8]" />
            </div>
            <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="relative text-center">
                  <span className="relative mx-auto grid h-[70px] w-[70px] place-items-center rounded-full border border-ink/10 bg-white">
                    <Drop className="h-8 w-6" level={(i + 1) / 3} />
                  </span>
                  <h3 className="mt-6 font-sans text-[21px] font-medium tracking-[-0.02em]">{t}</h3>
                  <p className="mx-auto mt-2 max-w-[300px] text-[15.5px] leading-relaxed text-ink-soft">{d}</p>
                </li>
              ))}
            </ol>
          </Reveal>
          <div className="mt-14 text-center">
            <Link href="/cek" className="arrow-btn inline-flex h-[52px] items-center gap-2.5 rounded-full bg-ink px-7 text-[16px] font-medium text-white transition hover:bg-[#1E1823]">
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
              <span className={`self-start rounded-full px-3 py-1 text-[13px] font-medium ${p.tone}`}>{p.tag}</span>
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
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-[32px] bg-[#221B27] px-5 py-20 text-white md:rounded-[44px] md:px-12 md:py-28">
          <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#E9705F]/25 blur-[120px]" aria-hidden />
          <div className="pointer-events-none absolute -bottom-48 -right-40 h-[560px] w-[560px] rounded-full bg-[#9C7BE0]/25 blur-[130px]" aria-hidden />
          <Reveal className="relative mx-auto max-w-[760px] text-center">
            <h2 className={`${H2} text-white`}>Satu hasil yang jelas, dan setiap bagiannya bisa langsung dipakai</h2>
          </Reveal>

          <Glow className="relative mt-14 grid gap-4 md:grid-cols-6">
            {/* faktor */}
            <Tile className="md:col-span-4" title="Kemungkinan penyebab, diurutkan" sub="Yang paling berpengaruh di atas, lengkap dengan penjelasannya.">
              <div className="space-y-3 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
                {[
                  ["Frekuensi pumping belum optimal", 0.88],
                  ["Ukuran corong kurang pas", 0.62],
                  ["Obat yang sedang diminum", 0.38],
                ].map(([t, w], i) => (
                  <div key={t as string}>
                    <div className="flex justify-between text-[14px]"><span>{t}</span><span className="text-white/50">#{i + 1}</span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="bar-fill h-full rounded-full bg-gradient-to-r from-[#F28B78] to-[#F7A8C0]" style={{ ["--w" as string]: w, transitionDelay: `${i * 150 + 200}ms` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Tile>
            {/* safety */}
            <Tile className="md:col-span-2" title="Cek keamanan dulu" sub="Ada tanda bahaya? Mama langsung diarahkan ke tenaga kesehatan.">
              <div className="grid h-[132px] place-items-center rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
                <div className="relative grid h-16 w-16 place-items-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#9FD3B0]/30 [animation-duration:2.2s]" />
                  <span className="relative grid h-14 w-14 place-items-center rounded-full bg-[#9FD3B0]/20 text-[24px] text-[#B8EBC8]">✓</span>
                </div>
              </div>
            </Tile>
            {/* booster */}
            <Tile className="md:col-span-3" title="Bahan aktif yang aman untuk Mama" sub="Tingkat bukti, kelebihan, keterbatasan, dan efek sampingnya.">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3 ring-1 ring-white/10">
                  <span><span className="block text-[15px] font-medium">Daun kelor</span><span className="text-[12.5px] text-white/50">Moringa oleifera</span></span>
                  <span className="rounded-full bg-[#9FD3B0]/20 px-2.5 py-1 text-[12px] text-[#B8EBC8]">Bukti rendah–sedang</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl px-4 py-3 ring-1 ring-white/10">
                  <span><span className="block text-[15px] font-medium text-white/50 line-through decoration-[#F28B78]">Fenugreek</span><span className="text-[12.5px] text-white/50">Tidak sesuai: riwayat alergi</span></span>
                  <span className="rounded-full bg-[#F28B78]/15 px-2.5 py-1 text-[12px] text-[#F7B3A6]">Dikeluarkan</span>
                </div>
              </div>
            </Tile>
            {/* action plan */}
            <Tile className="md:col-span-3" title="Langkah yang bisa Mama mulai" sub="Konkret, berurutan, dan realistis untuk hari Mama.">
              <ol className="space-y-2.5">
                {["Pumping 8–12 kali per 24 jam, satu sesi malam", "Ukur puting, sesuaikan corong pompa", "Diskusikan obat dengan dokter"].map((t, i) => (
                  <li key={t} className="flex items-start gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-[14.5px] ring-1 ring-white/10">
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] ${i === 0 ? "bg-[#F28B78] text-[#221B27]" : "ring-1 ring-white/30"}`}>{i === 0 ? "✓" : ""}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </Tile>
            {/* produk */}
            <Tile className="md:col-span-2" title="Produk yang terverifikasi" sub="Status BPOM atau izin negara asal, dicek tim forMama.">
              <div className="flex gap-2">
                {["BPOM", "Komposisi", "Label"].map((t) => (
                  <span key={t} className="flex-1 rounded-xl bg-white/[0.06] py-3 text-center text-[13px] ring-1 ring-white/10">{t}</span>
                ))}
              </div>
            </Tile>
            {/* pdf */}
            <Tile className="md:col-span-2" title="Laporan PDF" sub="Bisa dibawa saat konsultasi dengan konselor laktasi.">
              <div className="relative h-[72px]">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="absolute left-1/2 top-0 h-[72px] w-[56px] rounded-lg bg-white/90 shadow-lg" style={{ transform: `translateX(${-28 + (i - 1) * 22}px) rotate(${(i - 1) * 8}deg)`, opacity: 0.55 + i * 0.2 }}>
                    <span className="m-2 block h-1 w-6 rounded bg-coral/70" />
                    <span className="mx-2 block h-1 w-9 rounded bg-ink/15" />
                    <span className="mx-2 mt-1 block h-1 w-7 rounded bg-ink/15" />
                  </span>
                ))}
              </div>
            </Tile>
            {/* rujukan */}
            <Tile className="md:col-span-2" title="Rujukan bila perlu" sub="Konselor laktasi forMama di klinik, online, atau home care.">
              <a href={WA} target="_blank" rel="noreferrer" className="arrow-btn inline-flex h-11 items-center gap-2 self-start rounded-full bg-white px-5 text-[14.5px] font-medium text-ink">Konsultasi <Arrow /></a>
            </Tile>
          </Glow>

          <div className="relative mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/cek" className="arrow-btn inline-flex h-[52px] items-center gap-2.5 rounded-full bg-white px-7 text-[16px] font-medium text-ink transition hover:-translate-y-0.5">
              Lihat hasil untuk Mama <Arrow />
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
            { t: "Coba-coba booster", v: "Berminggu-minggu", w: 1, c: "bg-[#F08BA6]", d: "Ganti merek, tunggu hasil, ganti lagi. Penyebab sebenarnya belum tentu tersentuh." },
            { t: "Tanya di grup", v: "Jawaban beragam", w: 0.62, c: "bg-[#F3B562]", d: "Banyak saran, tapi tidak melihat kondisi dan riwayat Mama secara utuh." },
            { t: "MilkSense", v: "± 3–20 menit", w: 0.12, c: "bg-[#7FCB9A]", d: "Pertanyaan terarah, aturan klinis forMama, dan hasil yang aman untuk kondisi Mama.", best: true },
          ].map((x) => (
            <div key={x.t} className={`relative rounded-[28px] p-7 ${x.best ? "bg-ink text-white" : "border border-ink/[0.08] bg-white"}`}>
              {x.best && <span className="absolute -top-3 right-6 rounded-full bg-[#B795E8] px-3 py-1 text-[12.5px] font-medium text-white">Disarankan</span>}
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
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTI.map(([q, n, s], i) => (
              <Reveal key={n} delay={i * 120} className={`flex flex-col justify-between rounded-[28px] p-7 ${i === 0 ? "bg-ink text-white" : "border border-ink/[0.08] bg-white"}`}>
                <p className={`font-sans text-[20px] leading-snug tracking-[-0.015em] ${i === 0 ? "md:text-[24px]" : ""}`}>“{q}”</p>
                <p className="mt-8 flex items-center gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-full text-[15px] font-medium ${i === 0 ? "bg-white/15" : "bg-coral-wash text-coral-deep"}`}>{n.split(" ")[1][0]}</span>
                  <span>
                    <span className="block text-[15px] font-medium">{n}</span>
                    <span className={`text-[13px] ${i === 0 ? "text-white/60" : "text-ink-soft"}`}>{s}</span>
                  </span>
                </p>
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
                <span className="chev grid h-8 w-8 shrink-0 place-items-center rounded-full bg-milk text-[18px] transition-transform duration-300">+</span>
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

      <footer className="mx-auto max-w-[1180px] px-5 pb-12 pt-8">
        <div className="flex flex-col justify-between gap-8 border-t border-ink/10 pt-10 md:flex-row">
          <div className="max-w-[420px]">
            <Logo />
            <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">
              MilkSense membantu Mama memahami kemungkinan penyebab ASI terasa kurang. Bukan pengganti diagnosis atau konsultasi tenaga kesehatan, tidak menjanjikan produksi ASI pasti naik, dan tidak memberikan resep obat.
            </p>
          </div>
          <div className="flex gap-14 text-[14.5px]">
            <div className="space-y-2">
              <p className="text-ink-soft">Bantuan</p>
              <a href={WA} target="_blank" rel="noreferrer" className="block hover:text-coral-deep">WhatsApp forMama</a>
              <a href="https://formamacare.com" className="block hover:text-coral-deep">formamacare.com</a>
            </div>
            <div className="space-y-2">
              <p className="text-ink-soft">MilkSense</p>
              <a href="#cara" className="block hover:text-coral-deep">Cara kerja</a>
              <a href="#paket" className="block hover:text-coral-deep">Paket</a>
            </div>
          </div>
        </div>
        <p className="mt-10 text-[13px] text-ink-soft">© 2026 forMama. Prototype: konten klinis masih contoh.</p>
      </footer>
    </div>
  );
}

function FloatCard({ children, className, r, delay }: { children: React.ReactNode; className: string; r: string; delay: string }) {
  return (
    <div className={`absolute z-10 ${className}`} style={{ ["--r" as string]: r }}>
      <div className="float rounded-2xl bg-white/85 px-4 py-3.5 shadow-[0_24px_50px_-24px_rgba(80,40,50,0.45)] ring-1 ring-white backdrop-blur-xl" style={{ animationDelay: delay }}>
        {children}
      </div>
    </div>
  );
}

function Tile({ title, sub, className = "", children }: { title: string; sub: string; className?: string; children: React.ReactNode }) {
  return (
    <Reveal className={`glow-card flex flex-col justify-between gap-6 rounded-[24px] bg-white/[0.05] p-6 ring-1 ring-white/10 ${className}`}>
      <div>
        <h3 className="font-sans text-[19px] font-medium tracking-[-0.015em]">{title}</h3>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-white/60">{sub}</p>
      </div>
      {children}
    </Reveal>
  );
}

function Check({ light = false }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`h-[18px] w-[18px] shrink-0 ${light ? "text-[#F7A8C0]" : "text-coral"}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

function PainIcon({ kind }: { kind: "bottle" | "chat" | "alert" }) {
  const bg = { bottle: "bg-[#FFE1D3] text-[#C9564A]", chat: "bg-[#EADFFB] text-[#6A4BB0]", alert: "bg-[#FFF0CC] text-[#9A6A10]" }[kind];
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
