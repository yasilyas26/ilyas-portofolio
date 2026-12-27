import "server-only"
import { isDeepStrictEqual } from "node:util"
import { cacheLife } from "next/cache"
import { bacaLogin } from "@/lib/riwayat-login"
import { baca, tulis } from "@/lib/simpanan"

const REPO = "yasilyas26/ilyas-portofolio"
const FILE = "riwayat.json"
const MAKS = 100

export type Catatan = {
  /** Commit di GitHub, perubahan yang disimpan lewat /26, atau login ke /26. */
  asal: "github" | "panel" | "login"
  /** ISO 8601. */
  waktu: string
  judul: string
  rincian: string[]
  href?: string
  /** Versi situs setelah commit ini. Hanya ada kalau versinya naik. */
  versi?: string
}
/** `versi`: versi situs sekarang, atau null kalau GitHub sedang tidak bisa dibaca. */
export type Changelog = { daftar: Catatan[]; versi: string | null; githubGagal: boolean }

type Commit = { sha: string; html_url: string; commit: { message: string; committer: { date: string } } }

async function ambilCommit(): Promise<Commit[]> {
  const semua: Commit[] = []
  // Versinya dihitung dari commit pertama, jadi semua halaman dibaca.
  for (let halaman = 1; ; halaman++) {
    const res = await fetch(`https://api.github.com/repos/${REPO}/commits?per_page=100&page=${halaman}`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) throw new Error(`GitHub menjawab ${res.status}`)
    const isi = (await res.json()) as Commit[]
    semua.push(...isi)
    if (isi.length < 100) return semua
  }
}

/**
 * Versi setelah tiap commit, dari yang terlama. Mulai dari 1.0.0, lalu mengikuti awalan pesannya:
 * "fix:" menaikkan angka terakhir, "feat:" angka tengah, dan tanda seru ("feat!:") angka depan.
 */
function hitungVersi(pesan: string[]) {
  let [besar, fitur, perbaikan] = [1, 0, 0]
  return pesan.map((p, i) => {
    const [, jenis, seru] = p.match(/^(\w+)(?:\([^)]*\))?(!)?:/) ?? []
    if (seru) [besar, fitur, perbaikan] = [besar + 1, 0, 0]
    else if (/^feat$/i.test(jenis)) [fitur, perbaikan] = [fitur + 1, 0]
    else if (/^fix$/i.test(jenis)) perbaikan++
    else if (i > 0) return undefined
    return `${besar}.${fitur}.${perbaikan}`
  })
}

/** Semua commit di GitHub, yang terbaru di atas. null kalau gagal diambil, dan dicoba lagi lima menit kemudian. */
async function getCommit(): Promise<Catatan[] | null> {
  "use cache"
  // Tanpa token GitHub membatasi 60 permintaan per jam, jadi hasilnya disimpan sebentar.
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
  try {
    const semua = await ambilCommit()
    const versi = hitungVersi(semua.map((c) => c.commit.message).reverse()).reverse()
    return semua.map(({ html_url, commit }, i) => {
      const [judul, ...sisa] = commit.message.split("\n").map((b) => b.trim())
      return {
        asal: "github",
        waktu: commit.committer.date,
        judul,
        // Baris atribusi di akhir pesan commit tidak ikut.
        rincian: sisa.filter((b) => b && !/^[\w-]+-by:/i.test(b)).map((b) => b.replace(/^[-*] /, "")),
        href: html_url,
        versi: versi[i],
      }
    })
  } catch (e) {
    console.error("Commit GitHub gagal diambil:", e)
    return null
  }
}

async function bacaRiwayat(): Promise<Catatan[]> {
  const isi = await baca(FILE)
  return isi ? JSON.parse(isi.toString("utf8")) : []
}

/** Catat satu perubahan dari /26. Datanya sudah tersimpan duluan, jadi kegagalan di sini tidak menggagalkannya. */
export async function catatPerubahan(judul: string, rincian: string[] = []) {
  try {
    const baru: Catatan = { asal: "panel", waktu: new Date().toISOString(), judul, rincian }
    const daftar = [baru, ...(await bacaRiwayat())].slice(0, MAKS)
    await tulis(FILE, Buffer.from(JSON.stringify(daftar)), "application/json")
  } catch (e) {
    console.error("Riwayat gagal dicatat:", e)
  }
}

/** Nama kolom yang isinya berbeda. Hanya namanya yang dicatat, bukan isinya. */
export function yangBerubah(label: Record<string, string>, lama: object, baru: object) {
  const a = lama as Record<string, unknown>
  const b = baru as Record<string, unknown>
  // Lewat JSON, supaya kolom kosong dan kolom yang tidak ada dianggap sama. Formulir mengirim \r\n untuk ganti baris.
  const rapi = (v: unknown) => JSON.parse(JSON.stringify(v === "" ? null : (v ?? null)).replaceAll("\\r\\n", "\\n"))
  return [...new Set(Object.keys(label).filter((k) => !isDeepStrictEqual(rapi(a[k]), rapi(b[k]))).map((k) => label[k]))]
}

/** Gabungan commit GitHub, perubahan dari /26, dan login ke /26, yang terbaru di atas. */
export async function bacaChangelog(): Promise<Changelog> {
  const [commit, riwayat, login] = await Promise.all([
    getCommit(),
    bacaRiwayat().catch((e) => {
      console.error("Riwayat gagal dibaca:", e)
      return []
    }),
    bacaLogin().catch((e) => {
      console.error("Riwayat login gagal dibaca:", e)
      return []
    }),
  ])
  const daftar = [...riwayat, ...login, ...(commit ?? [])].sort((a, b) => Date.parse(b.waktu) - Date.parse(a.waktu))
  const versi = commit?.find((c) => c.versi)?.versi ?? null
  return { daftar, versi, githubGagal: commit === null }
}
