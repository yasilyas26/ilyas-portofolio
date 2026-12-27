import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { dictionaries, isLocale, type Locale } from "@/content/site"
import { alamat, type Halaman } from "@/lib/i18n"

/** Bahasa dari alamat. 404 kalau tidak dikenal atau tidak cocok dengan segmennya. */
export function getLocale(value: string, harus?: Locale): Locale {
  if (!isLocale(value) || (harus && value !== harus)) notFound()
  return value
}

export function getMetadata(value: string, halaman?: Halaman): Metadata {
  if (!isLocale(value)) return {}
  const t = dictionaries[value]

  return {
    ...(halaman && { title: t[halaman] }),
    alternates: {
      // Bagian beranda isinya sama dengan beranda.
      canonical: alamat(value, halaman === "proyek" ? halaman : undefined),
      languages: { id: alamat("id", halaman), en: alamat("en", halaman) },
    },
  }
}
