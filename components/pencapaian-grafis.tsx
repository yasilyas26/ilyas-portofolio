import { Eye } from "lucide-react"
import Image from "next/image"
import { AngkaNaik } from "@/components/angka-naik"
import { GambarKartu } from "@/components/gambar-kartu"
import { PutarVideo } from "@/components/putar-video"
import type { IsiSitus } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { perSegmen, totalTayangan, tulisTayangan } from "@/lib/tayangan"
import { cn } from "@/lib/utils"

type Pencapaian = IsiSitus["grafis"]["pencapaian"][number]

/** Bagian Pencapaian: jumlah tayangan yang besar, rinciannya per segmen, dan videonya. */
export function PencapaianGrafis({
  daftar,
  ket,
  perusahaan,
  tempat,
  lang,
}: {
  daftar: Pencapaian[]
  ket: string
  perusahaan: IsiSitus["grafis"]["perusahaan"]
  tempat: IsiSitus["grafis"]["tempat"]
  lang: Locale
}) {
  const t = dictionaries[lang].pencapaian
  const jumlah = totalTayangan(daftar, lang)
  const segmen = perSegmen(daftar, lang)
  // Yang tanpa sampul hanya ikut dihitung.
  const kartuVideo = daftar.filter((p) => p.gambar.src)
  // Logonya dari pita perusahaan, dipilih lewat nama yang disebut di keterangan.
  const disebut = (nama: string) => !!nama && ket.toLowerCase().includes(nama.toLowerCase())
  const logo = perusahaan.find((p) => p.logo && disebut(p.nama))
  // Nama lengkapnya dari daftar tempat karya, misalnya "MSI Indonesia".
  const namaTempat = tempat.find((p) => disebut(p.nama[lang]))?.nama[lang] ?? logo?.nama

  return (
    <section id="pencapaian" className="mx-auto max-w-[96rem] scroll-mt-16 px-4 pb-24 sm:px-8 sm:pb-32">
      <div
        data-blok=""
        className="flex flex-col items-center gap-x-16 gap-y-14 overflow-hidden rounded-[2rem] bg-(--lavender) px-5 py-12 text-[#17141f] sm:rounded-[3rem] sm:px-12 sm:py-16 lg:flex-row lg:justify-between lg:px-16"
      >
        <div className="min-w-0 max-lg:w-full">
          {logo && (
            <p className="mb-6 flex items-center gap-4 text-2xl leading-none font-bold tracking-tight sm:text-3xl">
              <Image src={logo.logo} alt="" width={192} height={192} className="h-20 w-auto object-contain sm:h-24" />
              {namaTempat}
            </p>
          )}
          <h2 className="text-[clamp(2.25rem,4.4vw,4.25rem)] leading-none font-black tracking-[-0.055em] uppercase">{t.judul}</h2>
          {ket && <p className="mt-4 max-w-md text-lg leading-snug font-medium text-pretty">{ket}</p>}
          {/* Di tablet tegak rinciannya di samping angkanya. */}
          <div className="sm:max-lg:flex sm:max-lg:flex-wrap sm:max-lg:items-end sm:max-lg:gap-x-12">
            {jumlah && (
              <p className="mt-10 lg:mt-16">
                <span className="block text-[clamp(6rem,15vw,15rem)] leading-[0.8] font-black tracking-[-0.07em] text-[#5b2fc9]">
                  <AngkaNaik besar koma={lang === "id"} {...jumlah} />
                </span>
                <span className="mt-5 block text-xl font-bold tracking-tight sm:text-2xl">{t.total}</span>
              </p>
            )}
            {segmen.some((s) => s.nama) && (
              <ul className="mt-8 max-w-md border-t-2 border-[#17141f] sm:max-lg:min-w-64 sm:max-lg:flex-1">
                {segmen.map((s) => (
                  <li key={s.nama} className="flex items-baseline justify-between gap-6 border-b border-[#17141f]/25 py-3">
                    <span className="min-w-0 text-lg leading-tight font-bold tracking-tight">{s.nama || t.lainnya}</span>
                    {s.total && (
                      <span className="shrink-0 text-2xl font-black tracking-tight tabular-nums sm:text-3xl">
                        <AngkaNaik koma={lang === "id"} {...s.total} />
                        <span className="sr-only"> {t.tayangan}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <ul className="flex shrink-0 flex-wrap items-start justify-center gap-x-4 gap-y-8 max-lg:w-full sm:gap-x-6 lg:max-w-[42vw]">
          {kartuVideo.map((p, i) => {
            const kartu = "relative aspect-[9/16] w-full overflow-hidden rounded-3xl border-4 border-[#f4f2ed] bg-[#17141f] shadow-xl"
            const isi = (
              <>
                <GambarKartu gelap src={p.gambar.src} sizes="(min-width: 64rem) 15vw, 40vw" />
                {p.tayangan && (
                  <span className="absolute bottom-3 left-3 z-1 flex items-center gap-1.5 rounded-full bg-[#17141f] px-3 py-1.5 text-sm font-bold text-white">
                    <Eye aria-hidden className="size-4" />
                    {tulisTayangan(p.tayangan, lang)}
                    <span className="sr-only"> {t.tayangan}</span>
                  </span>
                )}
              </>
            )
            return (
              <li key={p.gambar.src} className={cn("w-[calc(50%-0.75rem)] max-w-[17rem]", kartuVideo.length > 2 ? "lg:w-[clamp(9rem,12.4vw,14rem)]" : "lg:w-[clamp(12rem,17vw,17rem)]", i % 2 ? "rotate-3 sm:mt-10" : "-rotate-3")}>
                {p.video ? (
                  <PutarVideo video={p.video} sampul={p.gambar.src} judul={p.nama[lang]} teks={t} className={kartu}>
                    {isi}
                  </PutarVideo>
                ) : (
                  <div className={kartu}>{isi}</div>
                )}
                <h3 className="mt-3 text-center leading-tight font-bold tracking-tight text-balance">{p.nama[lang]}</h3>
                {p.segmen && <p className="mt-0.5 text-center text-sm leading-tight font-medium text-balance">{p.segmen}</p>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
