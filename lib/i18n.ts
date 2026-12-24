import { locales, segmen, type Locale } from "@/content/site"

/** Halaman yang alamatnya mengikuti bahasa. Di beranda dipakai juga sebagai id bagiannya. */
export type Halaman = keyof (typeof segmen)[Locale]

export function alamat(lang: Locale, halaman?: Halaman) {
  return halaman ? `/${lang}/${segmen[lang][halaman]}` : `/${lang}`
}

export const alamatProyek = (lang: Locale, id: string) => `${alamat(lang, "proyek")}/${id}`

/** Halaman untuk sebuah segmen dalam bahasa apa pun, misalnya "about" menjadi "tentang". */
export function halamanDari(bagian: string | undefined) {
  for (const l of locales)
    for (const [halaman, isi] of Object.entries(segmen[l]))
      if (isi === bagian) return halaman as Halaman
  return null
}

/** Beranda, termasuk alamat bagiannya seperti /en/experience. Hanya proyek yang punya halaman sendiri. */
export function diBeranda(pathname: string) {
  const [, , bagian, sisa] = pathname.split("/")
  if (sisa) return false
  const halaman = halamanDari(bagian)
  return !bagian || (halaman !== null && halaman !== "proyek")
}

/** Alamat halaman yang sama dalam bahasa lain. */
export function padanan(pathname: string, tujuan: Locale) {
  const [, , bagian, id] = pathname.split("/")
  const halaman = halamanDari(bagian)
  if (!halaman) return alamat(tujuan)
  return halaman === "proyek" && id ? alamatProyek(tujuan, id) : alamat(tujuan, halaman)
}
