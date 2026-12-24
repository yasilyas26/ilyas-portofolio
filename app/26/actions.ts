"use server"

import { randomUUID } from "node:crypto"
import { updateTag } from "next/cache"
import { headers } from "next/headers"
import { KATEGORI, type Proyek } from "@/content/proyek"
import { akhiriSesi, cocok, mulaiSesi, sudahMasuk } from "@/lib/admin"
import { hapusMedia, jenisBerkas, MAKS_BERKAS } from "@/lib/berkas"
import { bacaIsi, simpanBagianIsi, TAG_ISI } from "@/lib/isi"
import { bacaProyek, simpanProyek, TAG_PROYEK } from "@/lib/proyek"
import { alamatBerkas, BAGIAN, bersihkan, IsianSalah, SKEMA } from "@/lib/skema-isi"
import { bisaMenyimpan, tulis } from "@/lib/simpanan"

export type Hasil = { ok: boolean; pesan: string } | null

const BATAS = 5
const JEDA = 15 * 60 * 1000
// Per proses server. Di Vercel tiap instance punya hitungan sendiri.
const percobaan = new Map<string, { jumlah: number; sampai: number }>()

export async function masuk(_: Hasil, form: FormData): Promise<Hasil> {
  const ip =
    (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "lokal"
  const kini = Date.now()
  for (const [k, v] of percobaan) if (v.sampai < kini) percobaan.delete(k)

  const catatan = percobaan.get(ip) ?? { jumlah: 0, sampai: kini + JEDA }
  if (catatan.jumlah >= BATAS)
    return { ok: false, pesan: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }
  // Dihitung sebelum pengecekan, supaya permintaan serentak tidak lolos.
  catatan.jumlah++
  percobaan.set(ip, catatan)

  const email = String(form.get("email") ?? "").slice(0, 200)
  const password = String(form.get("password") ?? "").slice(0, 200)
  if (!(await cocok(email, password)))
    return { ok: false, pesan: "Email atau password salah." }

  percobaan.delete(ip)
  await mulaiSesi()
  return null
}

export async function keluar() {
  await akhiriSesi()
}

/** Alamat halaman detail dari nama proyek, misalnya "mie-gacoy". */
function buatId(nama: string, daftar: Proyek[]) {
  const dasar =
    nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50).replace(/^-|-$/g, "") || "proyek"
  let id = dasar
  for (let n = 2; daftar.some((p) => p.id === id); n++) id = `${dasar}-${n}`
  return id
}

const gagal = (pesan: string): Hasil => ({ ok: false, pesan })

export async function simpan(_: Hasil, form: FormData): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal("Vercel Blob belum terhubung ke proyek ini.")

  const teks = (nama: string, maks: number) =>
    String(form.get(nama) ?? "").trim().slice(0, maks)

  /** Pasangan kolom Indonesia dan Inggris. Inggris kosong memakai yang Indonesia. */
  const duaBahasa = (nama: string, maks: number) => {
    const id = teks(`${nama}Id`, maks)
    return { id, en: teks(`${nama}En`, maks) || id }
  }

  const nama = teks("nama", 80)
  const href = teks("href", 500)
  const ringkasan = duaBahasa("ringkasan", 600)
  const kategori = KATEGORI.filter((k) => form.getAll("kategori").includes(k))
  if (!nama || !kategori.length || !ringkasan.id)
    return gagal("Nama, kategori, dan deskripsi wajib diisi.")
  if (!URL.canParse(href) || !/^https?:$/.test(new URL(href).protocol))
    return gagal("Link harus diawali http:// atau https://.")

  try {
    const daftar = await bacaProyek()
    const id = teks("id", 60)
    const lama = daftar.find((p) => p.id === id)
    if (id && !lama) return gagal("Proyek ini sudah tidak ada. Muat ulang halaman.")

    // Semua file diperiksa dulu, baru disimpan.
    const unggahan: { alamat: string; isi: Buffer; tipe: string }[] = []
    const alamat = { gambar: lama?.gambar ?? "", logo: lama?.logo ?? "" }
    for (const kolom of ["gambar", "logo"] as const) {
      const file = form.get(kolom)
      if (!(file instanceof File) || file.size === 0) continue
      if (file.size > MAKS_BERKAS) return gagal("Gambar terlalu besar. Maksimal 3 MB.")
      const isi = Buffer.from(await file.arrayBuffer())
      const jenis = jenisBerkas(isi)
      if (!jenis || jenis.akhiran === "pdf") return gagal("Gambar dan logo harus JPG, PNG, atau WebP.")
      alamat[kolom] = `/media/${randomUUID()}.${jenis.akhiran}`
      unggahan.push({ alamat: alamat[kolom], isi, tipe: jenis.tipe })
    }
    if (!alamat.gambar) return gagal("Pilih gambar dulu.")
    for (const f of unggahan) await tulis(f.alamat.slice(1), f.isi, f.tipe)

    const proyek: Proyek = {
      id: lama?.id ?? buatId(nama, daftar),
      nama,
      href,
      ...alamat,
      kategori,
      teknologi: teks("teknologi", 200)
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      ringkasan,
      peran: duaBahasa("peran", 100),
      konteks: duaBahasa("konteks", 150),
      cerita: duaBahasa("cerita", 5000),
    }
    await simpanProyek(
      lama ? daftar.map((p) => (p.id === lama.id ? proyek : p)) : [proyek, ...daftar],
    )
    if (lama && lama.gambar !== alamat.gambar) await hapusMedia(lama.gambar)
    if (lama && lama.logo !== alamat.logo) await hapusMedia(lama.logo)
  } catch (e) {
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_PROYEK)
  return { ok: true, pesan: `${nama} tersimpan.` }
}

export async function hapusProyek(id: string): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal("Vercel Blob belum terhubung ke proyek ini.")

  try {
    const daftar = await bacaProyek()
    const target = daftar.find((p) => p.id === id)
    if (!target) return gagal("Proyek ini sudah tidak ada.")
    await simpanProyek(daftar.filter((p) => p.id !== id))
    await hapusMedia(target.gambar)
    await hapusMedia(target.logo)
  } catch (e) {
    console.error(e)
    return gagal("Gagal menghapus. Coba lagi.")
  }

  updateTag(TAG_PROYEK)
  return { ok: true, pesan: "Proyek dihapus." }
}

/** Simpan satu bagian selain proyek. "data" berisi JSON, file barunya ada di "berkas0", "berkas1", dan seterusnya. */
export async function simpanIsi(nama: string, form: FormData): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal("Vercel Blob belum terhubung ke proyek ini.")
  const bagian = BAGIAN.find((b) => b === nama)
  if (!bagian) return gagal("Bagian ini tidak dikenal.")
  const { skema } = SKEMA[bagian]

  try {
    const lama = alamatBerkas(skema, (await bacaIsi())[bagian])

    const berkas = new Map<string, { alamat: string; isi: Buffer; tipe: string }>()
    for (const [kunci, file] of form) {
      if (!(file instanceof File)) continue
      if (file.size > MAKS_BERKAS) return gagal("File terlalu besar. Maksimal 3 MB.")
      const isi = Buffer.from(await file.arrayBuffer())
      const jenis = jenisBerkas(isi)
      if (!jenis) return gagal("Gambar harus JPG, PNG, atau WebP, dan CV harus PDF.")
      berkas.set(kunci, { alamat: `/media/${randomUUID()}.${jenis.akhiran}`, isi, tipe: jenis.tipe })
    }

    const nilai = bersihkan(skema, JSON.parse(String(form.get("data"))), {
      lama: new Set(lama),
      ambil: (nomor, pdf) => {
        const f = berkas.get(`berkas${nomor}`)
        if (!f || (f.tipe === "application/pdf") !== pdf)
          throw new IsianSalah(pdf ? "CV harus file PDF." : "Gambar harus JPG, PNG, atau WebP.")
        return f.alamat
      },
    })

    const dipakai = new Set(alamatBerkas(skema, nilai))
    for (const f of berkas.values())
      if (dipakai.has(f.alamat)) await tulis(f.alamat.slice(1), f.isi, f.tipe)
    await simpanBagianIsi(bagian, nilai)
    for (const alamat of lama) if (!dipakai.has(alamat)) await hapusMedia(alamat)
  } catch (e) {
    if (e instanceof IsianSalah) return gagal(e.message)
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_ISI)
  return { ok: true, pesan: "Tersimpan. Situs sudah memakai isi yang baru." }
}
