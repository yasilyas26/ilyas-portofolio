import "server-only"
import { cacheLife } from "next/cache"

const TAHUN_AWAL = 2026

/** Satu hari: [warna 0 sampai 4 dari GitHub, jumlah kontribusi]. */
export type Hari = [level: number, jumlah: number]
/** Hari diurutkan dari 1 Januari. */
export type KontribusiTahun = { tahun: number; total: number; hari: Hari[] }

async function ambilTahun(akun: string, tahun: number): Promise<KontribusiTahun> {
  const res = await fetch(
    `https://github.com/users/${encodeURIComponent(akun)}/contributions?from=${tahun}-01-01&to=${tahun}-12-31`,
    { signal: AbortSignal.timeout(8000) },
  )
  if (!res.ok) throw new Error(`GitHub menjawab ${res.status}`)
  const html = await res.text()

  // Jumlahnya ada di tooltip: "3 contributions on August 30th."
  const jumlah = new Map<string, number>()
  for (const [, id, n] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contribution/g))
    jumlah.set(id, Number(n.replaceAll(",", "")))

  const perTanggal = new Map<string, Hari>()
  for (const [kotak] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const isi = (nama: string) => kotak.match(new RegExp(`\\b${nama}="([^"]*)"`))?.[1] ?? ""
    perTanggal.set(isi("data-date"), [Number(isi("data-level")), jumlah.get(isi("id")) ?? 0])
  }
  if (!perTanggal.size) throw new Error("Format halaman GitHub berubah")

  const hari: Hari[] = []
  for (let t = Date.UTC(tahun, 0, 1); t < Date.UTC(tahun + 1, 0, 1); t += 86_400_000)
    hari.push(perTanggal.get(new Date(t).toISOString().slice(0, 10)) ?? [0, 0])
  return { tahun, total: hari.reduce((n, [, j]) => n + j, 0), hari }
}

/**
 * Kontribusi per tahun, dari yang terbaru sampai TAHUN_AWAL. Tahun baru ikut muncul sendiri.
 * GitHub tidak punya API publik untuk ini tanpa token, jadi datanya dibaca dari halaman
 * kontribusinya. Kalau gagal, hasilnya null dan dicoba lagi lima menit kemudian.
 */
export async function getKontribusi(tautanGitHub: string): Promise<KontribusiTahun[] | null> {
  "use cache"
  const akun = tautanGitHub.split("/").filter(Boolean).pop()
  if (!akun) {
    cacheLife("max")
    return null
  }
  const tahunIni = new Date().getUTCFullYear()
  try {
    const hasil = await Promise.all(
      Array.from({ length: tahunIni - TAHUN_AWAL + 1 }, (_, i) => ambilTahun(akun, tahunIni - i)),
    )
    cacheLife("hours")
    return hasil
  } catch (e) {
    console.error("Kontribusi GitHub gagal diambil:", e)
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
    return null
  }
}
