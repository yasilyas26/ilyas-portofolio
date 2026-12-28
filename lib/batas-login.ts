import "server-only"
import { createHash } from "node:crypto"
import { perintah, redis } from "@/lib/redis"

export const BATAS_LOGIN = 5
const JEDA = 15 * 60 // detik

const percobaan = new Map<string, { jumlah: number; sampai: number }>()
// IP-nya disamarkan, karena hanya perlu untuk mencocokkan.
const kunci = (ip: string) => `login:${createHash("sha256").update(ip).digest("hex").slice(0, 32)}`

/**
 * Tambah satu percobaan dari alamat ini, lalu kembalikan jumlahnya dalam 15 menit terakhir.
 * Hitungan di memori hanya berlaku per server, jadi kalau Redis terhubung dihitung juga di sana.
 */
export async function hitungPercobaan(ip: string) {
  const kini = Date.now()
  for (const [k, v] of percobaan) if (v.sampai < kini) percobaan.delete(k)
  const catatan = percobaan.get(ip) ?? { jumlah: 0, sampai: kini + JEDA * 1000 }
  const jumlah = ++catatan.jumlah
  percobaan.set(ip, catatan)
  if (!redis()) return jumlah
  try {
    const [bersama] = await perintah([["INCR", kunci(ip)], ["EXPIRE", kunci(ip), JEDA, "NX"]])
    return Math.max(jumlah, Number(bersama))
  } catch (e) {
    console.error("Batas login di Redis gagal, memakai hitungan di memori:", e)
    return jumlah
  }
}

export async function lupakanPercobaan(ip: string) {
  percobaan.delete(ip)
  if (redis()) await perintah([["DEL", kunci(ip)]]).catch((e) => console.error(e))
}
