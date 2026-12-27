import "server-only"
import { hapus } from "@/lib/simpanan"

export const MAKS_BERKAS = 3 * 1024 * 1024

/** Jenis file dari isinya, bukan dari nama atau tipe yang dikirim browser. */
export function jenisBerkas(b: Buffer) {
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP")
    return { akhiran: "webp", tipe: "image/webp" }
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)
    return { akhiran: "jpg", tipe: "image/jpeg" }
  if (b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a")
    return { akhiran: "png", tipe: "image/png" }
  if (b.subarray(0, 5).toString("latin1") === "%PDF-")
    return { akhiran: "pdf", tipe: "application/pdf" }
  return null
}

export async function hapusMedia(alamat: string) {
  if (!alamat.startsWith("/media/")) return
  // File yatim tidak merusak situs, jadi kegagalan di sini cukup dicatat.
  await hapus(alamat.slice(1)).catch((e) => console.error(e))
}
