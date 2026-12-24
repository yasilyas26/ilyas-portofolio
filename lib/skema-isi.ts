import type { IsiSitus } from "@/content/isi"

// Satu skema untuk formulir di /26 dan pemeriksaan di server.

type Umum = { label: string; petunjuk?: string; wajib?: boolean }
export type Kolom = Umum &
  (
    | { jenis: "teks"; maks: number; baris?: number; dua?: boolean }
    | { jenis: "tautan" | "email" | "gambar" | "foto" | "pdf" | "centang" }
    /** Beberapa kata, dipisah koma. */
    | { jenis: "kata"; maks: number }
    /** `tetap`: jumlah barisnya tidak bisa diubah. */
    | { jenis: "daftar"; butir: Skema; judul: string; tambah: string; maks: number; tetap?: number }
  )
export type Skema = Record<string, Kolom>

const teks = (label: string, maks: number, lain: Partial<Umum> & { baris?: number } = {}): Kolom => ({
  jenis: "teks",
  label,
  maks,
  ...lain,
})
const dua = (label: string, maks: number, lain: Partial<Umum> & { baris?: number } = {}): Kolom => ({
  jenis: "teks",
  dua: true,
  label,
  maks,
  ...lain,
})
const wajib = { wajib: true }

const kegiatan = (tambah: string, tempat: string, kota: string): Skema => ({
  daftar: {
    jenis: "daftar",
    label: "Daftar, urut dari yang tampil paling atas",
    judul: "tempat",
    tambah,
    maks: 40,
    butir: {
      tempat: teks(tempat, 100, wajib),
      kota: dua(kota, 100),
      berjalan: { jenis: "centang", label: "Masih berlangsung (titiknya berdenyut)" },
      peran: {
        jenis: "daftar",
        label: "Posisi",
        judul: "posisi",
        tambah: "Tambah posisi",
        maks: 10,
        butir: {
          posisi: dua("Posisi", 120, wajib),
          waktu: dua("Waktu, misalnya Feb - Agu 2026", 60),
        },
      },
    },
  },
})

export const SKEMA: Record<keyof IsiSitus, { nama: string; pesan: string; skema: Skema }> = {
  beranda: {
    nama: "Beranda",
    pesan: "Foto, nama, dan tulisan di bagian atas situs.",
    skema: {
      nama: teks("Nama lengkap", 80, wajib),
      panggilan: teks("Nama di navbar", 20, wajib),
      judulSitus: teks("Judul tab browser", 60, wajib),
      foto: {
        jenis: "foto",
        label: "Foto",
        petunjuk: "Pakai PNG atau WebP berlatar transparan, setengah badan, wajah di atas tengah. Kalau tidak transparan, latarnya ikut tampil.",
        wajib: true,
      },
      judul: {
        jenis: "daftar",
        label: "Judul besar, tiga baris",
        judul: "utama",
        tambah: "",
        maks: 3,
        tetap: 3,
        butir: {
          awal: dua("Bagian abu-abu", 40),
          utama: dua("Bagian yang menonjol", 40, wajib),
        },
      },
      status: dua("Tulisan status di samping judul", 40, { petunjuk: "Kosongkan untuk menyembunyikan." }),
      tagline: dua("Deskripsi situs (untuk Google dan pratinjau tautan)", 200, { ...wajib, baris: 2 }),
      judulLogo: dua("Judul deretan logo", 100),
      perusahaan: {
        jenis: "daftar",
        label: "Deretan logo",
        petunjuk: "Proyek yang punya logo otomatis ikut di belakangnya.",
        judul: "nama",
        tambah: "Tambah logo",
        maks: 12,
        butir: {
          nama: teks("Nama", 40, wajib),
          logo: {
            jenis: "gambar",
            label: "Logo",
            petunjuk: "Boleh kosong. Merek yang dikenal, seperti MSI, logonya dicari otomatis.",
          },
        },
      },
      judulProyek: dua("Judul bagian proyek", 100, wajib),
    },
  },
  tentang: {
    nama: "Tentang",
    pesan: "Bio, kemampuan teknis, dan keahlian.",
    skema: {
      bio: dua("Bio", 3000, { ...wajib, baris: 9, petunjuk: "Beri satu baris kosong di antara paragraf." }),
      kelompokSkill: {
        jenis: "daftar",
        label: "Kemampuan teknis",
        judul: "nama",
        tambah: "Tambah kelompok",
        maks: 8,
        butir: {
          nama: dua("Nama kelompok", 60, wajib),
          isi: {
            jenis: "kata",
            label: "Isi, pisahkan dengan koma",
            maks: 500,
            wajib: true,
            petunjuk: "Logonya muncul otomatis kalau mereknya dikenal.",
          },
        },
      },
      judulKeahlian: dua("Judul bagian keahlian", 100, wajib),
      pesanKeahlian: dua("Kalimat di bawah judul keahlian", 300, { baris: 2 }),
      keahlian: {
        jenis: "daftar",
        label: "Keahlian",
        judul: "nama",
        tambah: "Tambah keahlian",
        maks: 12,
        butir: { nama: dua("Nama", 80, wajib), isi: dua("Penjelasan", 400, { ...wajib, baris: 3 }) },
      },
    },
  },
  pengalaman: {
    nama: "Pengalaman",
    pesan: "Tempat magang dan pekerjaan lepas.",
    skema: kegiatan("Tambah pengalaman", "Tempat kerja", "Kota"),
  },
  organisasi: {
    nama: "Organisasi & Event",
    pesan: "Organisasi dan acara yang pernah kamu ikuti.",
    skema: kegiatan("Tambah organisasi atau event", "Nama organisasi atau event", "Kota"),
  },
  kuliah: {
    nama: "Proyek Kuliah",
    pesan: "Daftar singkat di samping pengalaman. Kartu proyeknya diatur di menu Proyek.",
    skema: kegiatan("Tambah proyek kuliah", "Nama proyek", "Keterangan, misalnya Tugas kuliah"),
  },
  kontak: {
    nama: "Kontak",
    pesan: "Ajakan kerja sama, email, media sosial, dan CV.",
    skema: {
      judul: dua("Judul ajakan", 100, wajib),
      pesan: dua("Kalimat ajakan", 300, { baris: 2 }),
      email: { jenis: "email", label: "Email", wajib: true },
      github: { jenis: "tautan", label: "GitHub", petunjuk: "Grafik kontribusi juga diambil dari akun ini." },
      linkedin: { jenis: "tautan", label: "LinkedIn" },
      instagram: { jenis: "tautan", label: "Instagram" },
      cv: { jenis: "pdf", label: "CV (PDF, maksimal 3 MB)" },
    },
  },
}

export const BAGIAN = Object.keys(SKEMA) as (keyof IsiSitus)[]

/** Kesalahan isian. Pesannya boleh ditampilkan ke admin. */
export class IsianSalah extends Error {}

/** File baru dikirim terpisah, dan di dalam data hanya ditulis nomornya. */
export type RujukanBerkas = { berkas: number; width?: number; height?: number }

type Konteks = {
  /** Alamat file yang sudah dipakai bagian ini. Alamat lain ditolak. */
  lama: Set<string>
  /** Alamat file baru menurut nomornya, setelah jenisnya diperiksa. */
  ambil: (nomor: unknown, pdf: boolean) => string
}

const objek = (v: unknown) =>
  (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, unknown>
const string = (v: unknown, maks: number) =>
  (typeof v === "string" ? v : "").replaceAll("\r\n", "\n").trim().slice(0, maks)
const ukuran = (v: unknown) => {
  if (!Number.isInteger(v) || (v as number) < 1 || (v as number) > 5000)
    throw new IsianSalah("Ukuran foto tidak terbaca. Pilih ulang fotonya.")
  return v as number
}

/** Label tanpa keterangan setelah koma atau kurung. */
const namaPendek = (k: Kolom) => k.label.split(/[,(]/)[0].trim()

function bersihkanKolom(k: Kolom, v: unknown, ktx: Konteks, letak: string): unknown {
  const salah = (pesan: string) => new IsianSalah(`${letak}${namaPendek(k)} ${pesan}`)
  const periksaKosong = (isi: string) => {
    if (k.wajib && !isi) throw salah("wajib diisi.")
    return isi
  }
  const berkas = (nilai: unknown, pdf: boolean) => {
    if (nilai && typeof nilai === "object") return ktx.ambil(objek(nilai).berkas, pdf)
    const alamat = periksaKosong(string(nilai, 200))
    if (alamat && !ktx.lama.has(alamat)) throw salah("sudah berubah. Muat ulang halaman.")
    return alamat
  }

  switch (k.jenis) {
    case "teks": {
      if (!k.dua) return periksaKosong(string(v, k.maks))
      const id = periksaKosong(string(objek(v).id, k.maks))
      return { id, en: string(objek(v).en, k.maks) || id }
    }
    case "email": {
      const isi = periksaKosong(string(v, 200))
      if (isi && !/^[^\s@?&:]+@[^\s@?&:]+\.[^\s@?&:]+$/.test(isi)) throw salah("tidak benar.")
      return isi
    }
    case "tautan": {
      const isi = periksaKosong(string(v, 500))
      if (isi && (!URL.canParse(isi) || !/^https?:$/.test(new URL(isi).protocol)))
        throw salah("harus diawali https://.")
      return isi
    }
    case "centang":
      return v === true
    case "kata": {
      const isi = [...new Set(string(v, k.maks).split(",").map((t) => t.trim()).filter(Boolean))]
      if (k.wajib && !isi.length) throw salah("wajib diisi.")
      return isi
    }
    case "gambar":
      return berkas(v, false)
    case "pdf":
      return berkas(v, true)
    case "foto": {
      const { src, berkas: nomor, width, height } = objek(v)
      return {
        src: berkas(nomor === undefined ? src : { berkas: nomor }, false),
        width: ukuran(width),
        height: ukuran(height),
      }
    }
    case "daftar": {
      const isi = Array.isArray(v) ? v : []
      if (isi.length > k.maks || (k.tetap && isi.length !== k.tetap))
        throw salah(`maksimal ${k.maks}.`)
      return isi.map((b, i) => bersihkan(k.butir, b, ktx, `${letak}${namaPendek(k)} nomor ${i + 1}: `))
    }
  }
}

/** Hanya kolom yang ada di skema yang lolos. Melempar IsianSalah kalau ada yang keliru. */
export function bersihkan(skema: Skema, nilai: unknown, ktx: Konteks, letak = ""): Record<string, unknown> {
  const isi = objek(nilai)
  return Object.fromEntries(
    Object.entries(skema).map(([nama, k]) => [nama, bersihkanKolom(k, isi[nama], ktx, letak)]),
  )
}

/** Semua alamat file (gambar dan PDF) di dalam satu bagian. */
export function alamatBerkas(skema: Skema, nilai: unknown): string[] {
  const isi = objek(nilai)
  return Object.entries(skema).flatMap(([nama, k]) => {
    const v = isi[nama]
    if (k.jenis === "gambar" || k.jenis === "pdf") return typeof v === "string" && v ? [v] : []
    if (k.jenis === "foto") return [String(objek(v).src)]
    if (k.jenis === "daftar") return (v as unknown[]).flatMap((b) => alamatBerkas(k.butir, b))
    return []
  })
}
