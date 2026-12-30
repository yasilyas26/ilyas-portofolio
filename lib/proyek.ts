import "server-only"
import type { Metadata } from "next"
import { cacheLife, cacheTag } from "next/cache"
import { proyekBawaan, type Proyek } from "@/content/proyek"
import { dictionaries, isLocale } from "@/content/site"
import { alamatProyek } from "@/lib/i18n"
import { baca, tulis } from "@/lib/simpanan"

const FILE = "proyek.json"
export const TAG_PROYEK = "proyek"
const KOSONG = { id: "", en: "" }
const BAWAAN = {
  logo: "",
  deretan: true,
  peran: KOSONG,
  konteks: KOSONG,
  cerita: KOSONG,
  galeri: [],
}

/** Formulir mengirim \r\n untuk ganti baris. */
const ceritaSama = (a?: Proyek["cerita"], b?: Proyek["cerita"]) =>
  (["id", "en"] as const).every((l) => a?.[l].replaceAll("\r\n", "\n").trim() === b?.[l].replaceAll("\r\n", "\n").trim())

/** Data terbaru, tanpa cache, termasuk yang disembunyikan. Sebelum ada yang disimpan, pakai proyek bawaan. */
export async function bacaProyek(): Promise<Proyek[]> {
  const isi = await baca(FILE)
  if (!isi) return proyekBawaan.map((p) => ({ ...BAWAAN, ...p }))
  // Data yang disimpan versi lama belum punya semua field.
  return JSON.parse(isi.toString("utf8")).map((p: Proyek) => {
    const bawaan = proyekBawaan.find((b) => b.id === p.id)
    // Galeri yang masih kosong ikut memakai gambar bawaan, selama ceritanya belum diubah dan susunannya belum dipilih.
    const ikutBawaan = !p.susunan && !p.galeri?.length && ceritaSama(p.cerita, bawaan?.cerita)
    return {
      ...BAWAAN,
      ...bawaan,
      // Cerita yang sudah diubah lewat /26 tidak diganti dengan susunan bawaan.
      ...(p.cerita && !ceritaSama(p.cerita, bawaan?.cerita) && { susunan: undefined, kasus: undefined }),
      ...p,
      ...(ikutBawaan && bawaan?.galeri && { galeri: bawaan.galeri }),
      ...(ikutBawaan && bawaan && !p.konteks?.id && { konteks: bawaan.konteks }),
      kategori: Array.isArray(p.kategori) ? p.kategori : (bawaan?.kategori ?? []),
    }
  })
}

const yangTampil = (daftar: Proyek[]) => daftar.filter((p) => p.tampil !== false)

export const bacaProyekTampil = async () => yangTampil(await bacaProyek())

export async function simpanProyek(daftar: Proyek[]) {
  await tulis(
    FILE,
    Buffer.from(JSON.stringify(daftar, null, 2)),
    "application/json",
  )
}

/**
 * Untuk halaman publik. Diperbarui lewat TAG_PROYEK setiap ada perubahan. Tetap dicek ulang tiap
 * menit, karena halaman yang sedang dirender tepat saat perubahan disimpan bisa menyimpan data lama.
 */
export async function getProyek() {
  "use cache"
  cacheTag(TAG_PROYEK)
  cacheLife("minutes")
  return bacaProyekTampil()
}

/**
 * Satu proyek untuk halaman detail, beserta maksimal empat proyek berikutnya. Sengaja tidak lewat getProyek: hasil fungsi itu ikut
 * tersimpan di kerangka halaman saat build, jadi proyek yang baru ditambah dikira tidak ada.
 */
export async function getSatuProyek(id: string) {
  "use cache"
  cacheTag(TAG_PROYEK)
  cacheLife("minutes")
  const daftar = yangTampil(await bacaProyek())
  const n = daftar.findIndex((p) => p.id === id)
  if (n < 0) return null
  const lain = [...daftar.slice(n + 1), ...daftar.slice(0, n)].slice(0, 4)
  return { proyek: daftar[n], lain }
}

/** Cache Components butuh minimal satu parameter saat build. */
export async function getParamsProyek() {
  const daftar = await getProyek()
  return daftar.length ? daftar.map(({ id }) => ({ id })) : [{ id: "kosong" }]
}

export async function getMetadataProyek(lang: string, id: string): Promise<Metadata> {
  const proyek = (await getSatuProyek(id))?.proyek
  if (!isLocale(lang)) return {}
  if (!proyek) return { title: dictionaries[lang].tidakAda }
  return {
    title: proyek.nama,
    description: proyek.ringkasan[lang],
    alternates: {
      languages: { id: alamatProyek("id", id), en: alamatProyek("en", id) },
    },
  }
}
