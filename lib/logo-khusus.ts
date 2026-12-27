import "server-only"
import { cacheLife, cacheTag } from "next/cache"
import { kunciLogo, logoBerwarna, type Logo } from "@/lib/logo"
import { baca, tulis } from "@/lib/simpanan"

const FILE = "logo.json"
export const TAG_LOGO = "logo"

/** Logo teknologi yang diupload dari /26: kunci namanya, lalu alamat filenya. */
export async function bacaLogoKhusus(): Promise<Record<string, string>> {
  const isi = await baca(FILE)
  return isi ? JSON.parse(isi.toString("utf8")) : {}
}

export const simpanLogoKhusus = (logo: Record<string, string>) =>
  tulis(FILE, Buffer.from(JSON.stringify(logo, null, 2)), "application/json")

/** Logo tiap teknologi. Yang diupload didahulukan, sisanya dicari otomatis. */
export function gabungLogo(daftar: string[], khusus: Record<string, string>): Record<string, Logo> {
  const upload = daftar.flatMap((nama) => {
    const alamat = khusus[kunciLogo(nama)]
    return alamat ? [[nama, alamat] as const] : []
  })
  return { ...logoBerwarna(daftar), ...Object.fromEntries(upload) }
}

/** Untuk halaman publik. Aturan cache-nya sama dengan getProyek di lib/proyek.ts. */
export async function getLogo(daftar: string[]) {
  "use cache"
  cacheTag(TAG_LOGO)
  cacheLife("minutes")
  return gabungLogo(daftar, await bacaLogoKhusus())
}
