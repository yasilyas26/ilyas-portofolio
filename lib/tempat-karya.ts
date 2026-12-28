import type { DuaBahasa, IsiSitus } from "@/content/isi"
import type { Locale } from "@/content/site"

type Karya = IsiSitus["grafis"]["karya"][number]

/** Warna tiap tempat di web dan PDF, bergantian menurut urutannya di daftar karya. Sama di tema terang dan gelap. */
const WARNA = [
  { latar: "#2b50e0", teks: "#ffffff" },
  { latar: "#1f1c17", teks: "#ffffff" },
  { latar: "#f2c23e", teks: "#17140f" },
  { latar: "#1f7a55", teks: "#ffffff" },
  { latar: "#ff9ebb", teks: "#17140f" },
  { latar: "#6d3fd1", teks: "#ffffff" },
]

const samakan = (nama: string) => nama.trim().toLowerCase()

/** Jumlah karya tiap tempat untuk dasbor. Yang tempatnya tidak ada di daftar masuk ke yang terakhir. */
export function perDaftarTempat(karya: Karya[], tempat: DuaBahasa[], lainnya: string, lang: Locale) {
  const milik = (k: Karya) => tempat.findIndex((t) => samakan(t.id) === samakan(k.ket.id))
  return [
    ...tempat.map((t, i) => ({ nama: t[lang], karya: karya.filter((k) => milik(k) === i) })),
    { nama: lainnya, karya: karya.filter((k) => milik(k) < 0) },
  ]
}

/** Karya dikelompokkan menurut tempatnya, dengan warna masing-masing. */
export function perTempat(karya: Karya[], lang: Locale) {
  return [...new Set(karya.map((k) => k.ket[lang]))].map((nama, i) => ({
    nama,
    warna: WARNA[i % WARNA.length],
    karya: karya.filter((k) => k.ket[lang] === nama),
  }))
}
