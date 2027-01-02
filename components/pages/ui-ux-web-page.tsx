import { Plus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { BagianKontak } from "@/components/bagian-kontak"
import { IkonLogo } from "@/components/ikon-logo"
import { IsiTentang } from "@/components/isi-tentang"
import { KursorPemandu } from "@/components/kursor-pemandu"
import { Linimasa } from "@/components/linimasa"
import { NamaPutar } from "@/components/nama-putar"
import { Pameran } from "@/components/pameran"
import { ProyekFolder } from "@/components/proyek-folder"
import { StatusKerja } from "@/components/status-kerja"
import { TeksJalur } from "@/components/teks-jalur"
import { TeksNyala } from "@/components/teks-nyala"
import { GarisLatar } from "@/components/ui/garis-latar"
import { GulirTujuan } from "@/components/ui/gulir-tujuan"
import { Reveal } from "@/components/ui/reveal"
import { Spotlight } from "@/components/ui/spotlight"
import { kelasTulisan } from "@/content/font"
import { dictionaries, type Locale } from "@/content/site"
import { alamat, type Halaman } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLogo } from "@/lib/logo-khusus"
import { getProyek } from "@/lib/proyek"
import { TANPA_ANIMASI } from "@/lib/transisi"
import { cn } from "@/lib/utils"

// Sisanya ada di halaman semua proyek.
const MAKS_PROYEK = 4

/** `bagian`: langsung digulir ke bagian itu, untuk alamat seperti /en/ui-ux-web/experience. */
export async function HomePage({ lang, bagian }: { lang: Locale; bagian?: Halaman }) {
  const t = dictionaries[lang]
  const { beranda, tentang, pengalaman, organisasi, kuliah } = await getIsi()
  // Baris pertama judul (sapaan) hanya untuk mesin pencari dan pembaca layar, sisanya berjalan di rel.
  const profesi = beranda.judul.slice(1)
  const semuaProyek = await getProyek()
  const daftarProyek = semuaProyek.slice(0, MAKS_PROYEK)
  const logoProyek = await getLogo(daftarProyek.flatMap((p) => p.teknologi))
  const logoPerusahaan = await getLogo(beranda.perusahaan.map((p) => p.nama))
  const jejak = [
    ...beranda.perusahaan,
    ...semuaProyek.filter((p) => p.logo && p.deretan !== false).map(({ nama, logo }) => ({ nama, logo })),
  ]

  // Di layar lebar sejajar dengan judulnya, di HP setelah kartu terakhir.
  const tombolSemua = (
    <Link
      prefetch
      href={alamat(lang, "proyek")}
      transitionTypes={TANPA_ANIMASI}
      className="group inline-flex items-center gap-3 rounded-full bg-foreground px-6 py-3 font-bold text-background shadow-lg shadow-black/20 transition-opacity hover:opacity-90"
    >
      {t.semuaProyekTombol}
      <Plus aria-hidden className="size-5 transition-transform duration-300 group-hover:rotate-90" />
    </Link>
  )

  return (
    <>
      <div className="relative isolate">
        <GarisLatar />
        <GulirTujuan bagian={bagian} />
        {/* Dibatasi 64rem: di layar sangat tinggi atau zoom out, foto yang mengikuti tinggi ini tidak ikut membesar. */}
        <div className="flex min-h-[min(100svh,64rem)] flex-col">
          {/* Cahaya paling belakang, lalu nama besar, rel tulisan, dan fotonya paling depan. Geraknya di globals.css (.nama-putar). */}
          <section className="hero-uiux relative isolate flex flex-1 flex-col overflow-hidden">
            <Spotlight className="top-0 left-0 -z-10 md:left-40" fill="var(--primary)" />
            <NamaPutar
              nama={beranda.nama}
              className="absolute inset-x-0 top-22 -z-10 grid place-items-center leading-[0.8] font-black tracking-[-0.06em] uppercase select-none sm:top-24"
            />
            <div className="blur-fade relative mt-auto lg:-z-10 flex justify-center" style={{ "--delay": "0.9s" } as React.CSSProperties}>
              <TeksJalur
                daftar={profesi.map((b, i) => ({
                  teks: b.utama[lang].replace(/[.!]+$/, ""),
                  kelas: cn(i === profesi.length - 1 && "text-primary", kelasTulisan(b.utamaFont)),
                }))}
                className="h-auto w-full min-w-[60rem] shrink-0 overflow-visible"
              />
            </div>
            <Image
              src={beranda.foto.src}
              alt={`${t.fotoAlt} ${beranda.nama}`}
              width={beranda.foto.width}
              height={beranda.foto.height}
              preload
              sizes="(min-width: 640px) 560px, 90vw"
              className="hero-foto pointer-events-none absolute left-1/2 -z-10 w-auto max-w-none -translate-x-1/2 select-none"
            />
            <div className="mx-auto flex w-full max-w-[90rem] items-end justify-between gap-x-10 gap-y-5 px-4 pt-4 pb-10 max-lg:flex-col max-lg:items-center max-lg:text-center sm:px-8">
              <div className="blur-fade" style={{ "--delay": "0.7s" } as React.CSSProperties}>
                <h1 className="text-lg text-muted-foreground font-bold tracking-tight sm:text-2xl lg:max-w-64 2xl:max-w-none text-balance">
                  {beranda.nama}
                  <span className="sr-only">. {beranda.judul.map((b) => `${b.awal[lang]} ${b.utama[lang]}`).join(" ")}</span>
                </h1>
              </div>
              {beranda.statusAktif && beranda.status[lang] && (
                <div className="blur-fade shrink-0" style={{ "--delay": "0.9s" } as React.CSSProperties}>
                  <StatusKerja teks={beranda.status[lang]} />
                </div>
              )}
            </div>
          </section>

          {jejak.length > 0 && <section className="px-4 pb-10 text-center">
            <h2 className="text-sm text-balance text-muted-foreground">{beranda.judulLogo[lang]}</h2>
            <ul className="mx-auto mt-4 flex max-w-[54rem] flex-wrap items-center justify-center gap-x-7 gap-y-3 sm:gap-x-14">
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
          <div className="sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-x-8">
            <TeksNyala as="h2" teks={tentang.judulKeahlian[lang]} className="text-3xl font-semibold tracking-tight sm:text-4xl" />
            <TeksNyala teks={tentang.pesanKeahlian[lang]} className="mt-4 max-w-sm text-lg sm:max-lg:mt-1 text-muted-foreground" />
          </div>
          <ul className="border-t">
            {tentang.keahlian.map((k, i) => (
              <li key={i} className="grid gap-x-8 gap-y-2 border-b py-6 sm:grid-cols-2">
                <TeksNyala as="h3" teks={k.nama[lang]} className="text-xl font-medium tracking-tight" />
                <TeksNyala teks={k.isi[lang]} className="text-muted-foreground" />
              </li>
            ))}
          </ul>
        </section>}

        <div
          id="pengalaman"
          className="mx-auto grid max-w-6xl gap-x-10 gap-y-20 px-4 pt-28 sm:px-6 min-[44rem]:grid-cols-3 min-[44rem]:max-lg:gap-x-6 lg:px-8"
        >
          <Linimasa judul={pengalaman.judul[lang]} daftar={pengalaman.daftar} lang={lang} />
          <Linimasa judul={organisasi.judul[lang]} daftar={organisasi.daftar} lang={lang} />
          <Linimasa judul={kuliah.judul[lang]} daftar={kuliah.daftar} lang={lang} />
        </div>

        <section id="tentang" className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 lg:px-8">
          <TeksNyala as="h2" teks={tentang.judul[lang]} className="text-3xl font-semibold tracking-tight sm:text-4xl" />
          <IsiTentang lang={lang} />
        </section>

        <section
          id="proyek"
          className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-24 sm:px-6 lg:px-8"
        >
          <div className="flex items-end justify-between gap-6">
            <div>
              <TeksNyala as="h2" teks={beranda.judulProyek[lang]} className="text-3xl font-semibold tracking-tight sm:text-4xl" />
              {beranda.pesanProyek[lang] && (
                <TeksNyala teks={beranda.pesanProyek[lang]} className="mt-4 text-lg text-muted-foreground" />
              )}
            </div>
            <div className="shrink-0 max-sm:hidden">{tombolSemua}</div>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {daftarProyek.map((proyek) => (
              <Reveal key={proyek.id}>
                <ProyekFolder proyek={proyek} logo={logoProyek} lang={lang} />
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-10 flex justify-center sm:hidden">
            {tombolSemua}
          </Reveal>
        </section>

        <BagianKontak lang={lang} />
      </div>
      {/* Di luar pembungkusnya, supaya tetap di atas footer. */}
      <KursorPemandu nama={beranda.panggilan} obrolan={t.obrolan} />
    </>
  )
}
