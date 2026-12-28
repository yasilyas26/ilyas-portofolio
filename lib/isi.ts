import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { isiBawaan, type IsiSitus } from "@/content/isi"
import { baca, tulis } from "@/lib/simpanan"

const FILE = "situs.json"
export const TAG_ISI = "isi"
const GAMBAR_LAMA = ["/map/uiux-id.webp", "/map/uiux-en.webp", "/map/grafis.webp"]

/** Data terbaru, tanpa cache. Bagian yang belum pernah disimpan memakai isi bawaan. */
export async function bacaIsi(): Promise<IsiSitus> {
  const file = await baca(FILE)
  const simpanan = file ? JSON.parse(file.toString("utf8")) : {}
  const isi = Object.fromEntries(
    Object.entries(isiBawaan).map(([bagian, bawaan]) => [bagian, { ...bawaan, ...simpanan[bagian] }]),
  ) as IsiSitus
  // Judul yang disimpan versi lama belum punya font.
  isi.beranda.judul = isi.beranda.judul.map((b, i) => ({ ...isiBawaan.beranda.judul[i], ...b }))
  // Karya yang disimpan versi lama belum punya rincian untuk PDF.
  const kosong = { video: "", peran: { id: "", en: "" }, tujuan: { id: "", en: "" }, tools: [] }
  isi.grafis.karya = isi.grafis.karya.map((k) => ({ ...kosong, ...k }))
  isi.grafis.perusahaan = isi.grafis.perusahaan.map((p) => ({ ...p, jenis: p.jenis ?? { id: "", en: "" } }))
  isi.grafis.pencapaian = isi.grafis.pencapaian.map((p) => ({ ...p, segmen: p.segmen ?? "" }))
  // Gambar kartu bawaan versi lama diganti tangkapan layar hero yang baru. Gambar yang diunggah sendiri tetap.
  for (const kolom of ["uiuxGambar", "uiuxGambarEn", "grafisGambar"] as const)
    if (GAMBAR_LAMA.includes(isi.portofolio[kolom])) isi.portofolio[kolom] = isiBawaan.portofolio[kolom]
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
