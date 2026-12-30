"use server"

import { randomUUID } from "node:crypto"
import { updateTag } from "next/cache"
import { headers } from "next/headers"
import {
  BAGIAN_KASUS, KATEGORI, MAKS_GALERI, MAKS_JUDUL_GALERI, MAKS_KET_GALERI, MAKS_TEKNOLOGI, STATUS, TEMPAT_GAMBAR,
  type GambarGaleri, type Proyek,
} from "@/content/proyek"
import { akhiriSesi, cocok, mulaiSesi, sudahMasuk } from "@/lib/admin"
import { BATAS_LOGIN, hitungPercobaan, lupakanPercobaan } from "@/lib/batas-login"
import { hapusMedia, jenisBerkas, MAKS_BERKAS } from "@/lib/berkas"
import { catatPerubahan, yangBerubah } from "@/lib/changelog"
import { bacaIsi, simpanBagianIsi, TAG_ISI } from "@/lib/isi"
import { bacaProyek, simpanProyek, TAG_PROYEK } from "@/lib/proyek"
import { kunciLogo, type Logo } from "@/lib/logo"
import { bacaLogoKhusus, gabungLogo, simpanLogoKhusus, TAG_LOGO } from "@/lib/logo-khusus"
import { catatLogin } from "@/lib/riwayat-login"
import { alamatBerkas, BAGIAN, bersihkan, IsianSalah, SKEMA } from "@/lib/skema-isi"
import { bisaMenyimpan, tulis } from "@/lib/simpanan"

export type Hasil = { ok: boolean; pesan: string } | null

export async function masuk(_: Hasil, form: FormData): Promise<Hasil> {
  const h = await headers()
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "lokal"
  // Dihitung sebelum pengecekan, supaya permintaan serentak tidak lolos.
  const jumlah = await hitungPercobaan(ip)
  if (jumlah > BATAS_LOGIN)
    return { ok: false, pesan: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }

  const email = String(form.get("email") ?? "").slice(0, 200)
  const password = String(form.get("password") ?? "").slice(0, 200)
  if (!(await cocok(email, password))) {
    // Sekali per pemblokiran, supaya percobaan beruntun tidak memenuhi catatan.
    if (jumlah === BATAS_LOGIN) await catatLogin(h, ip, false)
    return { ok: false, pesan: "Email atau password salah." }
  }

  await lupakanPercobaan(ip)
  await catatLogin(h, ip, true)
  await mulaiSesi()
  return null
}

export async function keluar() {
  await akhiriSesi()
}

/** Alamat halaman case study dari nama proyek, misalnya "mie-gacoy". */
function buatId(nama: string, daftar: Proyek[]) {
  const dasar =
    nama.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50).replace(/^-|-$/g, "") || "proyek"
  let id = dasar
  for (let n = 2; daftar.some((p) => p.id === id); n++) id = `${dasar}-${n}`
  return id
}

// Nama kolom proyek di changelog.
const KOLOM_PROYEK = {
  nama: "nama", href: "link", gambar: "gambar", logo: "logo", kategori: "kategori", status: "status",
  teknologi: "teknologi", deretan: "logo di beranda", ringkasan: "deskripsi", peran: "peran", konteks: "konteks", cerita: "cerita",
  susunan: "susunan case study", kasus: "isi case study UI/UX", galeri: "galeri",
}

const BELUM_SIAP = "Belum bisa menyimpan karena Vercel Blob belum terhubung."

const gagal = (pesan: string): Hasil => ({ ok: false, pesan })

export async function simpan(_: Hasil, form: FormData): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal(BELUM_SIAP)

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
    const periksa = async (file: File) => {
      if (file.size > MAKS_BERKAS) throw new IsianSalah("Gambar terlalu besar. Maksimal 3 MB.")
      const isi = Buffer.from(await file.arrayBuffer())
      const jenis = jenisBerkas(isi)
      if (!jenis || jenis.akhiran === "pdf") throw new IsianSalah("Gambar dan logo harus JPG, PNG, atau WebP.")
      const alamat = `/media/${randomUUID()}.${jenis.akhiran}`
      unggahan.push({ alamat, isi, tipe: jenis.tipe })
      return alamat
    }
    const alamat = { gambar: lama?.gambar ?? "", logo: lama?.logo ?? "" }
    for (const kolom of ["gambar", "logo"] as const) {
      const file = form.get(kolom)
      if (!(file instanceof File) || file.size === 0) continue
      alamat[kolom] = await periksa(file)
    }
    if (!alamat.gambar) return gagal("Pilih gambar dulu.")

    // Gambar lama dikenali dari alamatnya, gambar baru dari nomor filenya.
    const kiriman: unknown = JSON.parse(String(form.get("galeri") ?? "[]"))
    if (!Array.isArray(kiriman) || kiriman.length > MAKS_GALERI) return gagal(`Galeri maksimal ${MAKS_GALERI} gambar.`)
    const galeri: GambarGaleri[] = []
    for (const g of kiriman) {
      const pasangan = (id: unknown, en: unknown, maks: number) => {
        const [a, b] = [id, en].map((v) => String(v ?? "").trim().slice(0, maks))
        return { id: a, en: b || a }
      }
      const judul = pasangan(g?.judulId, g?.judulEn, MAKS_JUDUL_GALERI)
      const teksGambar = {
        ket: pasangan(g?.id, g?.en, MAKS_KET_GALERI),
        // Yang kosong tidak disimpan, supaya galeri lama tidak tercatat berubah.
        tempat: TEMPAT_GAMBAR.find((t) => t === g?.tempat && t !== "layar"),
        judul: judul.id || judul.en ? judul : undefined,
      }
      const ada = lama?.galeri.find((l) => l.src === g?.src)
      if (ada) {
        galeri.push({ ...ada, ...teksGambar })
        continue
      }
      const file = form.get(`galeri${Number(g?.berkas)}`)
      const [width, height] = [g?.width, g?.height].map(Number)
      if (!(file instanceof File) || ![width, height].every((n) => Number.isInteger(n) && n > 0 && n <= 5000))
        return gagal("Gambar galeri tidak terbaca. Muat ulang halaman, lalu coba lagi.")
      galeri.push({ src: await periksa(file), width, height, ...teksGambar })
    }
    for (const f of unggahan) await tulis(f.alamat.slice(1), f.isi, f.tipe)

    const proyek: Proyek = {
      id: lama?.id ?? buatId(nama, daftar),
      tampil: lama?.tampil ?? true,
      status: STATUS.find((s) => s === form.get("status")),
      nama,
      href,
      ...alamat,
      kategori,
      teknologi: [...new Set(teks("teknologi", MAKS_TEKNOLOGI).split(",").map((t) => t.trim()).filter(Boolean))],
      deretan: form.get("deretan") !== null,
      ringkasan,
      peran: duaBahasa("peran", 100),
      konteks: duaBahasa("konteks", 150),
      cerita: duaBahasa("cerita", 5000),
      susunan: form.get("susunan") === "uiux" ? "uiux" : lama?.susunan && "bebas",
      kasus: lama?.kasus || BAGIAN_KASUS.some((b) => teks(`${b}Id`, 1) || teks(`${b}En`, 1))
        ? (Object.fromEntries(BAGIAN_KASUS.map((b) => [b, duaBahasa(b, 2000)])) as Proyek["kasus"])
        : undefined,
      galeri,
    }
    await simpanProyek(
      lama ? daftar.map((p) => (p.id === lama.id ? proyek : p)) : [proyek, ...daftar],
    )
    if (!lama) await catatPerubahan(`Menambah proyek ${nama}`)
    else {
      const berubah = yangBerubah(KOLOM_PROYEK, lama, proyek)
      if (berubah.length) await catatPerubahan(`Mengubah proyek ${nama}`, berubah)
    }
    if (lama && lama.gambar !== alamat.gambar) await hapusMedia(lama.gambar)
    if (lama && lama.logo !== alamat.logo) await hapusMedia(lama.logo)
    for (const l of lama?.galeri ?? []) if (!galeri.some((g) => g.src === l.src)) await hapusMedia(l.src)
  } catch (e) {
    if (e instanceof IsianSalah) return gagal(e.message)
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_PROYEK)
  return { ok: true, pesan: `${nama} tersimpan.` }
}

/** Tampilkan atau sembunyikan satu proyek di situs. */
export async function aturTampil(id: string, tampil: boolean): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal(BELUM_SIAP)
  if (typeof tampil !== "boolean") return gagal("Pilihan tidak dikenal.")

  let nama: string
  try {
    const daftar = await bacaProyek()
    const target = daftar.find((p) => p.id === id)
    if (!target) return gagal("Proyek ini sudah tidak ada.")
    nama = target.nama
    await simpanProyek(daftar.map((p) => (p.id === id ? { ...p, tampil } : p)))
    await catatPerubahan(`${tampil ? "Menampilkan" : "Menyembunyikan"} proyek ${nama}`)
  } catch (e) {
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_PROYEK)
  return { ok: true, pesan: tampil ? `${nama} sekarang tampil di situs.` : `${nama} disembunyikan dari situs.` }
}

/** Naikkan (-1) atau turunkan (1) satu proyek. Urutannya sama dengan di situs. */
export async function geserProyek(id: string, arah: -1 | 1): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan()) return gagal(BELUM_SIAP)
  if (arah !== -1 && arah !== 1) return gagal("Pilihan tidak dikenal.")

  let nama: string
  let urutan: number
  try {
    const daftar = await bacaProyek()
    const dari = daftar.findIndex((p) => p.id === id)
    if (dari < 0) return gagal("Proyek ini sudah tidak ada.")
    const ke = dari + arah
    if (ke < 0 || ke >= daftar.length) return gagal("Proyek ini sudah di ujung daftar.")
    nama = daftar[dari].nama
    urutan = ke + 1
    ;[daftar[dari], daftar[ke]] = [daftar[ke], daftar[dari]]
    await simpanProyek(daftar)
    await catatPerubahan(`Memindahkan ${nama} ke urutan ${urutan}`)
  } catch (e) {
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_PROYEK)
  return { ok: true, pesan: `${nama} sekarang di urutan ${urutan}.` }
}

/** Logo untuk pratinjau di formulir. */
export async function cariLogo(daftar: string[]): Promise<Record<string, Logo>> {
  if (!(await sudahMasuk()) || !Array.isArray(daftar)) return {}
  const nama = daftar.filter((n) => typeof n === "string").slice(0, 60)
  return gabungLogo(nama, await bacaLogoKhusus())
}

/** Pasang logo sebuah teknologi, dipakai di seluruh situs. Tanpa file, kembali ke logo otomatis. */
export async function aturLogo(teknologi: string, form: FormData): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan()) return gagal(BELUM_SIAP)
  const nama = String(teknologi).trim().slice(0, 100)
  const kunci = kunciLogo(nama)
  if (!kunci) return gagal("Nama teknologinya belum benar.")

  const file = form.get("logo")
  const pasang = file instanceof File && file.size > 0
  try {
    const { [kunci]: lama, ...sisa } = await bacaLogoKhusus()
    if (pasang) {
      if (file.size > MAKS_BERKAS) return gagal("Logo terlalu besar. Maksimal 3 MB.")
      const isi = Buffer.from(await file.arrayBuffer())
      const jenis = jenisBerkas(isi)
      if (!jenis || jenis.akhiran === "pdf") return gagal("Logo harus PNG, JPG, atau WebP.")
      const alamat = `/media/${randomUUID()}.${jenis.akhiran}`
      await tulis(alamat.slice(1), isi, jenis.tipe)
      await simpanLogoKhusus({ ...sisa, [kunci]: alamat })
    } else await simpanLogoKhusus(sisa)
    if (lama) await hapusMedia(lama)
    await catatPerubahan(`${pasang ? "Mengganti" : "Menghapus"} logo ${nama}`)
  } catch (e) {
    console.error(e)
    return gagal("Gagal menyimpan logo. Coba lagi.")
  }

  updateTag(TAG_LOGO)
  return { ok: true, pesan: pasang ? `Logo ${nama} sudah dipakai di situs.` : `Logo ${nama} yang diupload sudah dihapus.` }
}

export async function hapusProyek(id: string): Promise<Hasil> {
  if (!(await sudahMasuk())) return gagal("Sesi habis. Muat ulang, lalu masuk lagi.")
  if (!bisaMenyimpan())
    return gagal(BELUM_SIAP)

  try {
    const daftar = await bacaProyek()
    const target = daftar.find((p) => p.id === id)
    if (!target) return gagal("Proyek ini sudah tidak ada.")
    await simpanProyek(daftar.filter((p) => p.id !== id))
    await catatPerubahan(`Menghapus proyek ${target.nama}`)
    await hapusMedia(target.gambar)
    await hapusMedia(target.logo)
    for (const g of target.galeri) await hapusMedia(g.src)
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
    return gagal(BELUM_SIAP)
  const bagian = BAGIAN.find((b) => b === nama)
  if (!bagian) return gagal("Bagian ini tidak dikenal.")
  const { skema, nama: judul } = SKEMA[bagian]

  try {
    const sebelum = (await bacaIsi())[bagian]
    const lama = alamatBerkas(skema, sebelum)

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
    const label = Object.fromEntries(Object.entries(skema).map(([k, v]) => [k, v.label]))
    const berubah = yangBerubah(label, sebelum, nilai)
    if (berubah.length) await catatPerubahan(`Mengubah ${judul}`, berubah)
    for (const alamat of lama) if (!dipakai.has(alamat)) await hapusMedia(alamat)
  } catch (e) {
    if (e instanceof IsianSalah) return gagal(e.message)
    console.error(e)
    return gagal("Gagal menyimpan. Coba lagi.")
  }

  updateTag(TAG_ISI)
  return { ok: true, pesan: "Tersimpan. Situs sudah memakai isi yang baru." }
}
