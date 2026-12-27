import "server-only"
import { baca, tulis } from "@/lib/simpanan"

// Hanya angka per hari dan per negara yang disimpan. Tidak ada IP, cookie, atau data perangkat.
type Catatan = { hari: Record<string, number>; negara: Record<string, number> }

export type Kunjungan =
  | { siap: false; alasan: "belum-terhubung" | "gagal" }
  | {
      siap: true
      total: number
      /** 14 hari terakhir, yang paling baru di akhir. */
      hari: { tanggal: string; jumlah: number }[]
      /** Terbanyak dulu. Kode dua huruf, atau XX kalau tidak diketahui. */
      negara: { kode: string; nama: string; jumlah: number }[]
    }

const FILE = "kunjungan.json"
const KUNCI = { hari: "kunjungan:hari", negara: "kunjungan:negara" }

/** Upstash Redis dari Vercel Marketplace. Namanya tergantung cara menghubungkannya. */
function redis() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

async function perintah(isi: (string | number)[][]): Promise<unknown[]> {
  const r = redis()
  if (!r) throw new Error("Redis belum terhubung")
  const respons = await fetch(`${r.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${r.token}` },
    body: JSON.stringify(isi),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  })
  if (!respons.ok) throw new Error(`Redis menjawab ${respons.status}`)
  return ((await respons.json()) as { result?: unknown; error?: string }[]).map((h) => {
    if (h.error) throw new Error(h.error)
    return h.result
  })
}

// Blob tidak dipakai: dua kunjungan bersamaan bisa saling menimpa, dan jatah tulisnya kecil.
const pakaiFile = () => !redis() && !process.env.VERCEL

const tanggal = (waktu: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(waktu)

async function bacaFile(): Promise<Catatan> {
  const isi = await baca(FILE)
  return isi ? JSON.parse(isi.toString("utf8")) : { hari: {}, negara: {} }
}

let antrean: Promise<unknown> = Promise.resolve()

export async function catatKunjungan(kode: string | null) {
  const negara = kode && /^[A-Z]{2}$/.test(kode) ? kode : "XX"
  const hari = tanggal(Date.now())
  if (redis()) {
    await perintah([
      ["HINCRBY", KUNCI.hari, hari, 1],
      ["HINCRBY", KUNCI.negara, negara, 1],
    ])
    return
  }
  if (!pakaiFile()) return
  // Satu per satu, supaya hitungannya tidak saling menimpa.
  const giliran = antrean.then(async () => {
    const c = await bacaFile()
    c.hari[hari] = (c.hari[hari] ?? 0) + 1
    c.negara[negara] = (c.negara[negara] ?? 0) + 1
    await tulis(FILE, Buffer.from(JSON.stringify(c)), "application/json")
  })
  antrean = giliran.catch(() => {})
  await giliran
}

/** HGETALL lewat REST berbentuk [nama, nilai, nama, nilai, ...]. */
const keObjek = (v: unknown) => {
  const d = (Array.isArray(v) ? v : []) as string[]
  return Object.fromEntries(d.flatMap((nama, i) => (i % 2 ? [] : [[nama, Number(d[i + 1])]])))
}

export async function bacaKunjungan(): Promise<Kunjungan> {
  if (!redis() && !pakaiFile()) return { siap: false, alasan: "belum-terhubung" }
  try {
    let c: Catatan
    if (redis()) {
      const [hari, negara] = await perintah([["HGETALL", KUNCI.hari], ["HGETALL", KUNCI.negara]])
      c = { hari: keObjek(hari), negara: keObjek(negara) }
    } else c = await bacaFile()

    const nama = new Intl.DisplayNames(["id"], { type: "region" })
    const kini = Date.now()
    return {
      siap: true,
      total: Object.values(c.hari).reduce((a, b) => a + b, 0),
      hari: Array.from({ length: 14 }, (_, i) => {
        const t = tanggal(kini - (13 - i) * 86_400_000)
        return { tanggal: t, jumlah: c.hari[t] ?? 0 }
      }),
      negara: Object.entries(c.negara)
        .map(([kode, jumlah]) => ({ kode, jumlah, nama: kode === "XX" ? "Tidak diketahui" : (nama.of(kode) ?? kode) }))
        .sort((a, b) => b.jumlah - a.jumlah),
    }
  } catch (e) {
    console.error(e)
    return { siap: false, alasan: "gagal" }
  }
}
