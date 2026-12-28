import type { Locale } from "@/content/site"

const SATUAN = {
  id: { m: " juta", k: " ribu", "": "" },
  en: { m: "m", k: "k", "": "" },
}

/** "24.3k" jadi 24300, "5,144" jadi 5144. null kalau tidak terbaca. */
function baca(teks: string) {
  if (/^\d{1,3}([.,]\d{3})+$/.test(teks)) return Number(teks.replace(/[.,]/g, ""))
  const cocok = /^(\d+(?:[.,]\d+)?)\s*(k|m)?$/i.exec(teks)
  if (!cocok) return null
  return Number(cocok[1].replace(",", ".")) * { "": 1, k: 1e3, m: 1e6 }[(cocok[2] ?? "").toLowerCase() as "" | "k" | "m"]
}

/** 46500 jadi "46,5 ribu" di Indonesia dan "46.5k" di Inggris. */
function singkat(jumlah: number, lang: Locale) {
  const satuan = jumlah >= 1e6 ? "m" : jumlah >= 1e3 ? "k" : ""
  const angka = Math.round((jumlah / { m: 1e6, k: 1e3, "": 1 }[satuan]) * 10) / 10
  const akhiran = SATUAN[lang][satuan]
  return { jumlah, angka, akhiran, teks: angka.toLocaleString(lang) + akhiran }
}

/** Tayangan satu video. Angka yang ditulis lengkap, seperti "5,144", tetap lengkap. */
export function tulisTayangan(teks: string, lang: Locale) {
  const n = baca(teks.trim())
  if (n === null) return teks
  return /[km]$/i.test(teks.trim()) ? singkat(n, lang).teks : n.toLocaleString(lang)
}

/** Jumlah semua tayangan. null kalau kosong atau ada yang tidak terbaca. */
export function totalTayangan(daftar: { tayangan: string }[], lang: Locale) {
  let jumlah = 0
  for (const { tayangan } of daftar) {
    const n = baca(tayangan.trim())
    if (n === null) return null
    jumlah += n
  }
  return jumlah ? singkat(jumlah, lang) : null
}

/** Total tiap segmen, yang terbanyak dulu. Yang tanpa segmen digabung di urutan terakhir. */
export function perSegmen(daftar: { segmen: string; tayangan: string }[], lang: Locale) {
  return [...new Set(daftar.map((p) => p.segmen))]
    .map((nama) => ({ nama, total: totalTayangan(daftar.filter((p) => p.segmen === nama), lang) }))
    .sort((a, b) => Number(!a.nama) - Number(!b.nama) || (b.total?.jumlah ?? 0) - (a.total?.jumlah ?? 0))
}
