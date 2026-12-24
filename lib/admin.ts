import "server-only"
import {
  createHash,
  createHmac,
  scrypt,
  timingSafeEqual,
} from "node:crypto"
import { io } from "next/cache"
import { cookies } from "next/headers"

const COOKIE = "sesi"
const UMUR = 60 * 60 * 24 * 7 // detik

function konfigurasi() {
  const email = process.env.ADMIN_EMAIL
  const hash = process.env.ADMIN_PASSWORD_HASH
  const rahasia = process.env.ADMIN_SESSION_SECRET
  if (!email || !hash?.includes(":") || !rahasia || rahasia.length < 32)
    return null
  return { email, hash, rahasia }
}

export const adminSiap = () => konfigurasi() !== null

const sama = (a: string, b: string) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  )

export async function cocok(email: string, password: string) {
  const k = konfigurasi()
  if (!k) return false
  const [garam, hash] = k.hash.split(":")
  const hasil = await new Promise<Buffer>((ok, gagal) =>
    scrypt(password, Buffer.from(garam, "hex"), 64, (e, h) =>
      e ? gagal(e) : ok(h),
    ),
  )
  // Keduanya selalu dihitung, supaya lama respons tidak membocorkan email.
  const emailCocok = sama(email.trim().toLowerCase(), k.email.toLowerCase())
  return sama(hasil.toString("hex"), hash) && emailCocok
}

// Hash password ikut jadi kunci: ganti password otomatis mengeluarkan semua sesi.
function tandaTangan(berakhir: string) {
  const k = konfigurasi()
  if (!k) return null
  return createHmac("sha256", k.rahasia + k.hash).update(berakhir).digest("hex")
}

const opsi = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/26",
} as const

export async function mulaiSesi() {
  const berakhir = String(Date.now() + UMUR * 1000)
  const jar = await cookies()
  jar.set(COOKIE, `${berakhir}.${tandaTangan(berakhir)}`, {
    ...opsi,
    maxAge: UMUR,
  })
}

export async function akhiriSesi() {
  const jar = await cookies()
  jar.set(COOKIE, "", { ...opsi, maxAge: 0 })
}

export async function sudahMasuk() {
  const nilai = (await cookies()).get(COOKIE)?.value
  if (!nilai) return false
  // Jam dibaca saat ada permintaan, bukan saat halaman disiapkan lebih dulu.
  await io()
  const [berakhir, ttd] = nilai.split(".")
  const benar = tandaTangan(berakhir)
  return Boolean(
    benar && ttd && sama(ttd, benar) && Number(berakhir) > Date.now(),
  )
}
