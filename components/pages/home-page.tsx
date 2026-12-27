import { Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { BagianKontak } from "@/components/bagian-kontak"
import { IkonLogo } from "@/components/ikon-logo"
import { IsiTentang } from "@/components/isi-tentang"
import { Linimasa } from "@/components/linimasa"
import { Pameran } from "@/components/pameran"
import { ProyekFolder } from "@/components/proyek-folder"
import { BlurFade } from "@/components/ui/blur-fade"
import { GarisLatar } from "@/components/ui/garis-latar"
import { GulirTujuan } from "@/components/ui/gulir-tujuan"
import { HeroPointer } from "@/components/ui/hero-pointer"
import { Reveal } from "@/components/ui/reveal"
import { SplitText } from "@/components/ui/split-text"
import { Spotlight } from "@/components/ui/spotlight"
import { kelasTulisan } from "@/content/font"
import type { IsiSitus } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { alamat, type Halaman } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLogo } from "@/lib/logo-khusus"
import { getProyek } from "@/lib/proyek"
import { TANPA_ANIMASI } from "@/lib/transisi"
import { cn } from "@/lib/utils"

// Sisanya ada di halaman semua proyek.
const MAKS_PROYEK = 4

// Jadwal animasi judul (detik).
const MULAI_KETIK = 1.3
const LANGKAH = 0.05

/** Potongan judul hero. Warnanya mengikuti posisi, fontnya dipilih di /26. */
type Potongan = { teks: string; kelas: string }

function potong(judul: IsiSitus["beranda"]["judul"], lang: Locale): Potongan[][] {
  return judul.map(({ awal, awalFont, utama, utamaFont }, b) => [
    ...(awal[lang]
      ? [{ teks: awal[lang], kelas: cn("font-light text-muted-foreground", kelasTulisan(awalFont)) }]
      : []),
    { teks: utama[lang], kelas: cn(b === judul.length - 1 && "text-primary", kelasTulisan(utamaFont)) },
  ])
}

/** Beri tiap potongan judul waktu mulai, supaya diketik berurutan. */
function jadwalkan(judul: Potongan[][]) {
  const panjang = judul.flat().map((p) => p.teks.replace(/\s/g, "").length)
  const mulai = (n: number) =>
    MULAI_KETIK + panjang.slice(0, n).reduce((a, b) => a + b, 0) * LANGKAH
  const baris = judul.map((potongan, b) => {
    const awal = judul.slice(0, b).flat().length
    return potongan.map((p, i) => ({
      ...p,
      delay: mulai(awal + i),
      bersambung: awal + i < panjang.length - 1,
    }))
  })
  return { baris, selesai: mulai(panjang.length) }
}

/** `bagian`: langsung digulir ke bagian itu, untuk alamat seperti /en/ui-ux-web/experience. */
export async function HomePage({ lang, bagian }: { lang: Locale; bagian?: Halaman }) {
  const t = dictionaries[lang]
  const { beranda, tentang, pengalaman, organisasi, kuliah } = await getIsi()
  const judul = jadwalkan(potong(beranda.judul, lang))
  const semuaProyek = await getProyek()
  const daftarProyek = semuaProyek.slice(0, MAKS_PROYEK)
  const logoProyek = await getLogo(daftarProyek.flatMap((p) => p.teknologi))
  const logoPerusahaan = await getLogo(beranda.perusahaan.map((p) => p.nama))
  const jejak = [
    ...beranda.perusahaan,
    ...semuaProyek.filter((p) => p.logo && p.deretan !== false).map(({ nama, logo }) => ({ nama, logo })),
  ]

  return (
    <div className="relative isolate">
      <GarisLatar />
      <GulirTujuan bagian={bagian} />
      {/* Dibatasi 64rem: di layar sangat tinggi atau zoom out, foto yang mengikuti tinggi ini tidak ikut membesar. */}
      <div className="flex min-h-[min(100svh,64rem)] flex-col">
        <section className="relative flex flex-1 overflow-hidden">
          <Spotlight
            className="top-0 left-0 md:left-40"
            fill="var(--primary)"
          />
          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-end px-4 pt-[min(71vw+1rem,19rem)] pb-12 sm:pt-32 sm:px-6 lg:px-8">
            {/* HP: foto mengisi ruang dari bawah navbar sampai judul. Ruangnya dijaga padding atas di pembungkusnya. */}
            <Image
              src={beranda.foto.src}
              alt={`${t.fotoAlt} ${beranda.nama}`}
              width={beranda.foto.width}
              height={beranda.foto.height}
              preload
              sizes="(min-width: 1024px) 640px, 90vw"
              className="pointer-events-none absolute right-0 bottom-[calc(22vw+8.5rem)] -z-10 h-[min(88vw,calc(100%-22vw-13rem))] w-auto max-w-none select-none [mask-composite:intersect] [mask-image:linear-gradient(to_bottom,black_72%,transparent_100%),linear-gradient(to_top_right,transparent_12%,black_32%)] sm:bottom-0 sm:h-[78%] sm:-translate-y-[2%] sm:[mask-image:linear-gradient(to_top,transparent_0,rgb(0_0_0/0.6)_18%,black_42%),linear-gradient(to_top_right,transparent_5%,rgb(0_0_0/0.3)_30%,black_52%)] lg:right-4 lg:h-[86%] lg:-translate-y-[4%]"
            />
            <SplitText
              text={beranda.nama}
              by="word"
              delay={0.1}
              step={0.06}
              className={cn("max-w-40 text-sm text-muted-foreground sm:max-w-none", kelasTulisan(beranda.namaFont))}
            />
            <h1 className="relative mt-4 text-[7.9vw] sm:text-[clamp(2.5rem,4.7vw,4rem)] leading-[1.1] font-semibold tracking-tighter">
              {judul.baris.map((potongan, b) => (
                <span key={b} className="block">
                  {potongan.map((p, n) => (
                    <SplitText
                      key={n}
                      text={p.teks}
                      typed
                      bersambung={p.bersambung}
                      delay={p.delay}
                      step={LANGKAH}
                      className={p.kelas}
                    />
                  ))}
                  {b === judul.baris.length - 1 && beranda.statusAktif && beranda.status[lang] && (
                    <span
                      className="blur-fade my-2 inline-flex items-center gap-3 rounded-full bg-foreground/10 px-4 py-2 backdrop-blur-md align-middle text-sm leading-normal font-medium tracking-normal whitespace-nowrap sm:ml-2"
                      style={{ "--delay": `${judul.selesai}s` } as React.CSSProperties}
                    >
                      <span aria-hidden className="titik-status" />
                      {beranda.status[lang]}
                    </span>
                  )}
                </span>
              ))}
              <HeroPointer
                mulai={MULAI_KETIK}
                selesai={judul.selesai + 0.1}
                pergi={judul.selesai + 1.5}
              />
            </h1>
            <BlurFade delay={3}>
              <div className="mt-8 border-t" />
            </BlurFade>
          </div>
        </section>

        {jejak.length > 0 && <section className="px-4 pb-10 text-center">
          <h2 className="text-sm text-muted-foreground">{beranda.judulLogo[lang]}</h2>
          <ul className="mx-auto mt-4 flex max-w-[45rem] flex-wrap items-center justify-center gap-x-7 gap-y-3 sm:gap-x-14">
            {jejak.map(({ nama, logo }, n) => (
              <li
                key={n}
                className="flex items-center gap-2 text-base font-semibold tracking-tight text-muted-foreground sm:text-lg"
              >
                {logo ? (
                  // Logo yang lebar, seperti Senimedia, boleh melebar supaya tidak mengecil.
                  <Image src={logo} alt="" width={128} height={64} className="h-7 w-auto max-w-16 min-w-7 shrink-0 object-contain" />
                ) : logoPerusahaan[nama] && (
                  <IkonLogo logo={logoPerusahaan[nama]} className="size-6 shrink-0" />
                )}
                {nama}
              </li>
            ))}
          </ul>
        </section>}
      </div>

      {semuaProyek.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Pameran
            daftar={semuaProyek.map(({ id, nama, gambar, logo, peran }) => ({ id, nama, gambar, logo, peran }))}
            lang={lang}
          />
        </div>
      )}

      {tentang.keahlian.length > 0 && <section className="mx-auto grid max-w-6xl gap-x-10 gap-y-12 px-4 pt-28 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:px-8">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tentang.judulKeahlian[lang]}</h2>
          <p className="mt-4 max-w-sm text-lg text-muted-foreground">{tentang.pesanKeahlian[lang]}</p>
        </Reveal>
        <ul className="border-t">
          {tentang.keahlian.map((k, i) => (
            <Reveal
              as="li"
              key={i}
              delay={i * 0.1}
              className="grid gap-x-8 gap-y-2 border-b py-6 sm:grid-cols-2"
            >
              <h3 className="text-xl font-medium tracking-tight">{k.nama[lang]}</h3>
              <p className="text-muted-foreground">{k.isi[lang]}</p>
            </Reveal>
          ))}
        </ul>
      </section>}

      <div
        id="pengalaman"
        className="mx-auto grid max-w-6xl gap-x-10 gap-y-20 px-4 pt-28 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8"
      >
        <Linimasa judul={pengalaman.judul[lang]} daftar={pengalaman.daftar} lang={lang} />
        <Linimasa judul={organisasi.judul[lang]} daftar={organisasi.daftar} lang={lang} />
        <Linimasa judul={kuliah.judul[lang]} daftar={kuliah.daftar} lang={lang} />
      </div>

      <section id="tentang" className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tentang.judul[lang]}</h2>
        </Reveal>
        <IsiTentang lang={lang} />
      </section>

      <section
        id="proyek"
        className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-24 sm:px-6 lg:px-8"
      >
        <Reveal>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            {beranda.judulProyek[lang]}
          </h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-5 md:mt-10 md:grid-cols-2">
          {daftarProyek.map((proyek) => (
            <Reveal key={proyek.id}>
              <ProyekFolder proyek={proyek} logo={logoProyek} lang={lang} />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 flex justify-center">
          <Link
            prefetch
            href={alamat(lang, "proyek")}
            transitionTypes={TANPA_ANIMASI}
            className="group inline-flex items-center gap-3 rounded-full bg-foreground px-7 py-4 font-bold text-background shadow-lg shadow-black/20 transition-opacity hover:opacity-90"
          >
            {t.semuaProyekTombol}
            <Plus aria-hidden className="size-5 transition-transform duration-300 group-hover:rotate-90" />
          </Link>
        </Reveal>
      </section>

      <BagianKontak lang={lang} />
    </div>
  )
}
