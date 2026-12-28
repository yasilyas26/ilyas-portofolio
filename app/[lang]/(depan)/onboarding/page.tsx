import { MapPortofolio } from "@/components/map-portofolio"
import { kelasTulisan } from "@/content/font"
import { dictionaries } from "@/content/site"
import { alamat, alamatDepan, alamatGrafis } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLocale } from "@/lib/page"
import { cn } from "@/lib/utils"

export async function generateMetadata({ params }: PageProps<"/[lang]/onboarding">) {
  const lang = getLocale((await params).lang)
  return {
    alternates: {
      canonical: alamatDepan(lang),
      languages: { id: alamatDepan("id"), en: alamatDepan("en") },
    },
  }
}

/** Layar pertama: pilih portofolio yang mau dibuka. */
export default async function Page({ params }: PageProps<"/[lang]/onboarding">) {
  const lang = getLocale((await params).lang)
  const { portofolio: p } = await getIsi()
  const t = dictionaries[lang]
  // Tangkapan layar bagian situsnya, di public/map.
  const berkas = (awalan: string, bagian: { id: string; nama: string; href: string }[]) =>
    bagian.map(({ id, nama, href }) => ({ nama, gambar: `/map/${awalan}-${id}-${lang}.webp`, href }))

  return (
    <div className="mx-auto flex w-full max-w-5xl min-[110rem]:max-w-6xl flex-1 flex-col justify-center px-4 pt-8 pb-10 sm:px-6 md:pt-6 md:pb-12">
      <h1 className="text-[clamp(1.75rem,10.5vw,3.25rem)] md:text-[clamp(2.75rem,5.4vw,3.5rem)] min-[110rem]:text-[4.25rem] leading-[1.1] font-semibold tracking-tighter">
        <span className={cn("font-light text-muted-foreground", kelasTulisan(p.judulAwalFont))}>{p.judulAwal[lang]}</span>{" "}
        <span className={kelasTulisan(p.judulMiringFont)}>
          {p.judulMiring[lang]}
        </span>{" "}
        <span className="block text-primary">
          <span className={kelasTulisan(p.judulAksenFont)}>{p.judulAksen[lang]}</span>
        </span>
      </h1>
      <div className="mt-14 grid gap-14 md:mt-16 md:grid-cols-2 md:gap-10 lg:gap-24">
        <MapPortofolio
          nonaktif={!p.uiuxAktif}
          href={alamat(lang)}
          gambar={lang === "id" ? p.uiuxGambar : p.uiuxGambarEn}
          berkas={berkas("uiux", [
            { id: "proyek", nama: t.proyek, href: `${alamat(lang)}#proyek` },
            { id: "pengalaman", nama: t.pengalaman, href: alamat(lang, "pengalaman") },
          ])}
          judul="UI/UX & Web Dev"
          tab={p.uiuxAktif ? undefined : p.uiuxStatus[lang]}
          keterangan={(p.uiuxAktif ? p.uiuxKeterangan : p.uiuxPesan)[lang]}
        />
        <MapPortofolio
          gelap
          nonaktif={!p.grafisAktif}
          href={alamatGrafis(lang)}
          gambar={lang === "id" ? p.grafisGambar : p.grafisGambarEn}
          berkas={berkas("grafis", [
            { id: "karya", nama: t.karya, href: alamatGrafis(lang, "karya") },
            { id: "pencapaian", nama: t.pencapaian.judul, href: alamatGrafis(lang, "pencapaian") },
          ])}
          tab={p.grafisAktif ? undefined : p.grafisStatus[lang]}
          judul="Graphic Designer"
          keterangan={(p.grafisAktif ? p.grafisKeterangan : p.grafisPesan)[lang]}
          className="justify-self-end md:mt-16"
        />
      </div>
    </div>
  )
}
