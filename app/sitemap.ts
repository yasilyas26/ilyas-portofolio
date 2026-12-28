import type { MetadataRoute } from "next"
import { locales, type Locale } from "@/content/site"
import { alamat, alamatDepan, alamatGrafis, alamatProyek } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getProyek } from "@/lib/proyek"
import { SITUS } from "@/lib/situs"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [proyek, { portofolio, grafis }] = await Promise.all([getProyek(), getIsi()])
  const halaman: ((lang: Locale) => string)[] = [
    (l) => alamatDepan(l),
    ...(portofolio.uiuxAktif
      ? [
          (l: Locale) => alamat(l),
          (l: Locale) => alamat(l, "proyek"),
          ...proyek.map((p) => (l: Locale) => alamatProyek(l, p.id)),
        ]
      : []),
    ...(portofolio.grafisAktif && grafis.karya.length ? [(l: Locale) => alamatGrafis(l)] : []),
  ]
  return halaman.flatMap((h) =>
    locales.map((lang) => ({
      url: SITUS + h(lang),
      alternates: { languages: { id: SITUS + h("id"), en: SITUS + h("en") } },
    })),
  )
}
