import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { isiBawaan, type IsiSitus } from "@/content/isi"
import { baca, tulis } from "@/lib/simpanan"

const FILE = "situs.json"
export const TAG_ISI = "isi"

/** Data terbaru, tanpa cache. Bagian yang belum pernah disimpan memakai isi bawaan. */
export async function bacaIsi(): Promise<IsiSitus> {
  const file = await baca(FILE)
  const simpanan = file ? JSON.parse(file.toString("utf8")) : {}
  const isi = Object.fromEntries(
    Object.entries(isiBawaan).map(([bagian, bawaan]) => [bagian, { ...bawaan, ...simpanan[bagian] }]),
  ) as IsiSitus
  // Judul yang disimpan versi lama belum punya font.
  isi.beranda.judul = isi.beranda.judul.map((b, i) => ({ ...isiBawaan.beranda.judul[i], ...b }))
  return isi
}

export async function simpanBagianIsi(bagian: keyof IsiSitus, nilai: unknown) {
  const file = await baca(FILE)
  const simpanan = file ? JSON.parse(file.toString("utf8")) : {}
  await tulis(
    FILE,
    Buffer.from(JSON.stringify({ ...simpanan, [bagian]: nilai }, null, 2)),
    "application/json",
  )
}

/** Untuk halaman publik. Aturan cache-nya sama dengan getProyek di lib/proyek.ts. */
export async function getIsi() {
  "use cache"
  cacheTag(TAG_ISI)
  cacheLife("minutes")
  return bacaIsi()
}

/** Tautan kontak yang terisi, urut seperti yang tampil. */
export function daftarSosmed(kontak: IsiSitus["kontak"]) {
  return [
    { label: "GitHub", href: kontak.github },
    { label: "LinkedIn", href: kontak.linkedin },
    { label: "Instagram", href: kontak.instagram },
  ].filter((k) => k.href)
}
