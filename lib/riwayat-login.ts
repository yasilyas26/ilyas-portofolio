import "server-only"
import { after, userAgent } from "next/server"
import type { Catatan } from "@/lib/changelog"
import { kirimKabarLogin } from "@/lib/kabar-login"
import { baca, tulis } from "@/lib/simpanan"

const FILE = "login.json"
const MAKS = 50
const SEJAM = 60 * 60 * 1000
type Login = Catatan & { asal: "login"; berhasil: boolean }

const namaNegara = new Intl.DisplayNames(["id"], { type: "region" })

/** Kota dan negara diisi Vercel dari alamat IP. Di komputer sendiri tidak ada. */
function lokasi(h: Headers) {
  const negara = h.get("x-vercel-ip-country")
  if (!negara || !/^[A-Z]{2}$/.test(negara)) return "Lokasi tidak diketahui"
  let kota = ""
  try {
    kota = decodeURIComponent(h.get("x-vercel-ip-city") ?? "").slice(0, 80)
  } catch {}
  return [kota, namaNegara.of(negara)].filter(Boolean).join(", ")
}

function perangkat(h: Headers) {
  const { browser, os, device } = userAgent({ headers: h })
  const merek = [device.vendor, device.model].filter(Boolean).join(" ")
  const nama = [browser.name, os.name && `di ${os.name}`].filter(Boolean).join(" ")
  return [nama || "Perangkat tidak dikenal", merek].filter(Boolean).join(", ").slice(0, 120)
}

export async function bacaLogin(): Promise<Login[]> {
  const isi = await baca(FILE)
  return isi ? JSON.parse(isi.toString("utf8")) : []
}

/** Catat login ke /26 dan kabari lewat email serta Telegram. Kegagalan di sini tidak menggagalkan loginnya. */
export async function catatLogin(h: Headers, ip: string, berhasil: boolean) {
  const baru: Login = {
    asal: "login",
    berhasil,
    waktu: new Date().toISOString(),
    judul: berhasil ? "Login ke panel admin" : "Login diblokir, password salah 5 kali",
    rincian: [`IP: ${ip.slice(0, 60)}`, `Lokasi: ${lokasi(h)}`, `Perangkat: ${perangkat(h)}`],
  }
  let lama: Login[] = []
  try {
    lama = await bacaLogin()
    // Dibatasi terpisah, supaya percobaan orang lain tidak menghapus catatan login yang berhasil.
    const sejenis = [baru, ...lama.filter((l) => l.berhasil === berhasil)].slice(0, MAKS)
    await tulis(FILE, Buffer.from(JSON.stringify([...sejenis, ...lama.filter((l) => l.berhasil !== berhasil)])), "application/json")
  } catch (e) {
    console.error("Login gagal dicatat:", e)
  }
  // Pemblokiran dikabari paling sering sejam sekali, supaya orang iseng tidak bisa membanjiri email dan Telegram.
  const baruDikabari = !berhasil && lama.some((l) => !l.berhasil && Date.now() - Date.parse(l.waktu) < SEJAM)
  if (!baruDikabari) after(() => kirimKabarLogin(baru))
}
