import type { Metadata } from "next"
import Link from "next/link"
import { MapGalat } from "@/components/galat"
import { Rambu } from "@/components/rambu"
import { dictionaries } from "@/content/site"
import { alamat, alamatDepan } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLocale } from "@/lib/page"

// Belum ada isinya, jadi belum perlu muncul di mesin pencari.
export const metadata: Metadata = { title: "Graphic Designer", robots: { index: false } }

export default async function Page({ params }: PageProps<"/[lang]/graphic-design">) {
  const lang = getLocale((await params).lang)
  const t = dictionaries[lang]
  const { portofolio, grafis } = await getIsi()

  return (
    <div className="flex flex-1 flex-col items-center justify-center overflow-x-clip pt-28 pb-16 text-center">
      <MapGalat>
        <Rambu />
      </MapGalat>
      <h1 className="mt-10 px-6 text-4xl font-semibold tracking-tighter text-balance sm:text-5xl">{grafis.judul[lang]}</h1>
      <p className="mt-4 max-w-xl px-6 text-lg text-balance text-muted-foreground">{grafis.pesan[lang]}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3 px-6">
        <Link
          href={alamatDepan(lang)}
          className="rounded-full border bg-background px-6 py-3 text-sm font-bold transition-colors hover:bg-muted"
        >
          {t.kembaliMemilih}
        </Link>
        {portofolio.uiuxAktif && (
          <Link
            prefetch
            href={alamat(lang)}
            className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {t.lihatUiux}
          </Link>
        )}
      </div>
    </div>
  )
}
