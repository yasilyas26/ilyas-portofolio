import { locales, segmen, type Locale } from "@/content/site"

/** Halaman yang alamatnya mengikuti bahasa. Di beranda dipakai juga sebagai id bagiannya. */
export type Halaman = keyof (typeof segmen)[Locale]

// Sama di kedua bahasa. Nama foldernya di app/[lang].
export const WEB = "ui-ux-web"
const GRAFIS = "graphic-design"
export const DEPAN = "onboarding"

/** Layar pilih portofolio. */
export const alamatDepan = (lang: Locale) => `/${lang}/${DEPAN}`

export const alamatGrafis = (lang: Locale) => `/${lang}/${GRAFIS}`

/** Halaman portofolio UI/UX dan web. Tanpa `halaman` berarti berandanya. */
export function alamat(lang: Locale, halaman?: Halaman) {
  return `/${lang}/${WEB}${halaman ? `/${segmen[lang][halaman]}` : ""}`
}

export const alamatProyek = (lang: Locale, id: string) => `${alamat(lang, "proyek")}/${id}`

/** Halaman untuk sebuah segmen dalam bahasa apa pun, misalnya "about" menjadi "tentang". */
export function halamanDari(bagian: string | undefined) {
  for (const l of locales)
    for (const [halaman, isi] of Object.entries(segmen[l]))
      if (isi === bagian) return halaman as Halaman
  return null
}

/** Beranda, termasuk alamat bagiannya seperti /en/ui-ux-web/experience. Hanya proyek yang punya halaman sendiri. */
export function diBeranda(pathname: string) {
  const [, , portofolio, bagian, sisa] = pathname.split("/")
  if (portofolio !== WEB || sisa) return false
  const halaman = halamanDari(bagian)
  return !bagian || (halaman !== null && halaman !== "proyek")
}

/** Alamat halaman yang sama dalam bahasa lain. */
export function padanan(pathname: string, tujuan: Locale) {
  const [, , portofolio, bagian, id] = pathname.split("/")
  if (!portofolio || portofolio === DEPAN) return alamatDepan(tujuan)
  if (portofolio === GRAFIS) return alamatGrafis(tujuan)
  const halaman = halamanDari(bagian)
  if (!halaman) return alamat(tujuan)
  return halaman === "proyek" && id ? alamatProyek(tujuan, id) : alamat(tujuan, halaman)
}
