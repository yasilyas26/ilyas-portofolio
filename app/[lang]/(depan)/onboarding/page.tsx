import { MapPortofolio } from "@/components/map-portofolio"
import { dictionaries } from "@/content/site"
import { alamat, alamatDepan, alamatGrafis } from "@/lib/i18n"
import { getLocale } from "@/lib/page"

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
  const t = dictionaries[lang]

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pt-8 pb-10 sm:px-6 md:pt-6 md:pb-12">
      <h1 className="text-[clamp(1.75rem,10.5vw,3.25rem)] md:text-[clamp(2rem,4.2vw,3.5rem)] leading-[1.1] font-semibold tracking-tighter">
        <span className="font-light text-muted-foreground">{t.pilihPortofolio.awal}</span>{" "}
        {/* Sama dengan gaya "miring" di home-page.tsx. */}
        <span className="font-serif text-[1.22em] leading-[0] font-medium tracking-tight italic">
          {t.pilihPortofolio.miring}
        </span>{" "}
        <span className="block text-primary">{t.pilihPortofolio.aksen}</span>
      </h1>
      <div className="mt-9 grid gap-8 md:mt-12 md:grid-cols-2 md:gap-16">
        <MapPortofolio
          href={alamat(lang)}
          gambar={`/map/uiux-${lang}.webp`}
          judul="UI/UX & Web Dev"
          keterangan={t.aplikasiWebsite}
        />
        <MapPortofolio
          gelap
          nonaktif
          href={alamatGrafis(lang)}
          gambar="/map/grafis.webp"
          tab={t.segeraHadir}
          judul="Graphic Designer"
          keterangan={t.masihDisiapkan}
          className="justify-self-end md:mt-16"
          classLayar="depan"
        />
      </div>
    </div>
  )
}
