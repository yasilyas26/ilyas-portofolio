import { FONT, FONT_TULISAN } from "@/content/font"
import type { DuaBahasa, IsiSitus } from "@/content/isi"

// Satu skema untuk formulir di /26 dan pemeriksaan di server.

type Umum = {
  label: string
  petunjuk?: string
  wajib?: boolean
  /** Hanya tampil di formulir saat kolom centang ini bernilai `nilai`. Isinya tetap tersimpan. */
  saat?: { kolom: string; nilai: boolean }
}
export type Kolom = Umum &
  (
    /** `pilihDari`: pilihannya diambil dari nama di daftar lain pada bagian yang sama. */
    | { jenis: "teks"; maks: number; baris?: number; dua?: boolean; pilihan?: DuaBahasa[]; pilihDari?: string }
    | { jenis: "email" | "foto" | "pdf" }
    /** `video`: boleh juga file video yang sudah ada di folder public. */
    | { jenis: "tautan"; video?: boolean }
    /** `lebar`: ukuran paling besar dalam piksel. Tanpa itu, dianggap logo kecil. */
    | { jenis: "gambar"; lebar?: number }
    /** `saklar`: tampil sebagai tombol on/off. */
    | { jenis: "centang"; saklar?: boolean }
    /** `tulisan`: untuk satu tulisan saja, dan boleh mengikuti font situs. */
    | { jenis: "font"; tulisan?: boolean }
    /** Daftar teknologi beserta logonya. Dikirim sebagai teks yang dipisah koma. */
    | { jenis: "kata"; maks: number }
    /** `sub`: kolom yang tampil kecil di samping judulnya. `tetap`: jumlah barisnya tidak bisa diubah. */
    | { jenis: "daftar"; butir: Skema; judul: string; sub?: string; tambah: string; maks: number; tetap?: number }
  )
export type Skema = Record<string, Kolom>

const teks = (label: string, maks: number, lain: Partial<Umum> & { baris?: number } = {}): Kolom => ({
  jenis: "teks",
  label,
  maks,
  ...lain,
})
const dua = (label: string, maks: number, lain: Partial<Umum> & { baris?: number; pilihan?: DuaBahasa[]; pilihDari?: string } = {}): Kolom => ({
  jenis: "teks",
  dua: true,
  label,
  maks,
  ...lain,
})
const wajib = { wajib: true }
const font = (label: string): Kolom => ({ jenis: "font", tulisan: true, label })

const STATUS_KARTU: DuaBahasa[] = [
  { id: "Segera hadir", en: "Coming soon" },
  { id: "Segera kembali", en: "Back soon" },
  { id: "Sedang diperbaiki", en: "Maintenance" },
  { id: "Ditutup sementara", en: "Closed for now" },
]
const JENIS_KERJA: DuaBahasa[] = [
  { id: "Magang", en: "Internship" },
  { id: "Freelance", en: "Freelance" },
  { id: "Organisasi", en: "Organisation" },
]
const PESAN_KARTU: DuaBahasa[] = [
  { id: "Under construction", en: "Under construction" },
  { id: "Masih disiapkan", en: "Still in preparation" },
  { id: "Sedang diperbarui", en: "Being updated" },
  { id: "Sedang dalam perbaikan", en: "Under maintenance" },
  { id: "Ada gangguan, sedang ditangani", en: "Having issues, fixing it now" },
  { id: "Tampilan baru sedang dibuat", en: "A new design is on the way" },
  { id: "Karya baru sedang ditambahkan", en: "New work is being added" },
  { id: "Ditutup untuk sementara", en: "Temporarily closed" },
]

const gambarKartu = (label: string): Kolom => ({
  jenis: "gambar",
  lebar: 1200,
  label,
  petunjuk: "Tampil di belakang kartu. Pakai gambar mendatar, misalnya 1200 x 780.",
  wajib: true,
})

const kartu = (awalan: string, nama: string, keterangan: DuaBahasa[], gambar: Skema): Skema => ({
  [`${awalan}Aktif`]: { jenis: "centang", saklar: true, label: nama },
  [`${awalan}Keterangan`]: dua("Keterangan", 40, {
    petunjuk: "Tulisan kecil di bawah judul kartu.",
    pilihan: keterangan,
    saat: { kolom: `${awalan}Aktif`, nilai: true },
  }),
  [`${awalan}Status`]: dua("Status", 24, {
    ...wajib,
    petunjuk: "Tulisan di pojok kartu. Memberi tahu pengunjung kapan bisa dibuka.",
    pilihan: STATUS_KARTU,
    saat: { kolom: `${awalan}Aktif`, nilai: false },
  }),
  [`${awalan}Pesan`]: dua("Alasan", 40, {
    petunjuk: "Tulisan kecil di bawah judul kartu.",
    pilihan: PESAN_KARTU,
    saat: { kolom: `${awalan}Aktif`, nilai: false },
  }),
  ...gambar,
})

const kegiatan = (tambah: string, tempat: string, kota: string): Skema => ({
  judul: dua("Judul bagian", 60, wajib),
  daftar: {
    jenis: "daftar",
    label: "Daftar",
    petunjuk: "Yang paling atas tampil duluan di situs. Klik untuk mengedit.",
    judul: "tempat",
    tambah,
    maks: 40,
    butir: {
      tempat: teks(tempat, 100, wajib),
      kota: dua(kota, 100),
      berjalan: { jenis: "centang", label: "Masih berlangsung", petunjuk: "Titiknya berdenyut di situs." },
      peran: {
        jenis: "daftar",
        label: "Posisi",
        judul: "posisi",
        tambah: "Tambah posisi",
        maks: 10,
        butir: {
          posisi: dua("Posisi", 120, wajib),
          waktu: dua("Waktu", 60, { petunjuk: "Contoh: Feb - Agu 2026" }),
        },
      },
    },
  },
})

const PETUNJUK_CV = "PDF, maksimal 3 MB. Yang kosong tidak tampil di situs."

export const SKEMA: Record<keyof IsiSitus, { nama: string; pesan: string; skema: Skema }> = {
  tampilan: {
    nama: "Tampilan situs",
    pesan: "Berlaku di semua halaman situs, kecuali tulisan yang fontnya dipilih sendiri. Panel ini tidak ikut berubah.",
    skema: { font: { jenis: "font", label: "Font" } },
  },
  portofolio: {
    nama: "Layar pilih portofolio",
    pesan: "Layar pertama situs, tempat pengunjung memilih portofolio. Kartu yang off jadi abu-abu dan tidak bisa dibuka.",
    skema: {
      judulAwal: dua("Judul, bagian abu-abu", 40, wajib),
      judulAwalFont: font("Font bagian abu-abu"),
      judulMiring: dua("Judul, bagian tengah", 40, wajib),
      judulMiringFont: font("Font bagian tengah"),
      judulAksen: dua("Judul, bagian ungu", 40, wajib),
      judulAksenFont: font("Font bagian ungu"),
      ...kartu("uiux", "UI/UX & Web Dev", [
        { id: "Aplikasi dan website", en: "Apps and websites" },
        { id: "Desain UI/UX dan website", en: "UI/UX design and websites" },
      ], {
        uiuxGambar: gambarKartu("Gambar untuk situs Indonesia"),
        uiuxGambarEn: gambarKartu("Gambar untuk situs Inggris"),
      }),
      ...kartu("grafis", "Graphic Designer", [
        { id: "Desain grafis", en: "Graphic design" },
        { id: "Desain grafis, motion, dan video", en: "Graphic, motion, and video" },
      ], {
        grafisGambar: gambarKartu("Gambar untuk situs Indonesia"),
        grafisGambarEn: gambarKartu("Gambar untuk situs Inggris"),
      }),
    },
  },
  grafis: {
    nama: "Halaman Graphic Designer",
    pesan: "Dibagi menurut bagian di situs. Satu tombol Simpan berlaku untuk semuanya.",
    skema: {
      judul: dua("Judul besar", 40, { ...wajib, petunjuk: "Tulisan paling besar di layar pertama. Kata terakhirnya masuk ke kotak ungu." }),
      nama: teks("Nama", 60, { ...wajib, petunjuk: "Tampil di bawah judul besar, dan jadi nama besar di sampul PDF." }),
      perusahaan: {
        jenis: "daftar",
        label: "Perusahaan",
        sub: "jenis",
        petunjuk: "Tempat magang, klien, atau organisasi. Tampil di bawah layar pertama dan di pita menyilang. Kalau kosong, dua-duanya tidak tampil.",
        judul: "nama",
        tambah: "Tambah perusahaan",
        maks: 12,
        butir: {
          nama: teks("Nama", 40, wajib),
          jenis: dua("Kerja sama", 24, { petunjuk: "Tampil kecil di bawah namanya.", pilihan: JENIS_KERJA }),
          logo: { jenis: "gambar", label: "Logo", petunjuk: "Boleh kosong. Pakai logo tanpa latar (PNG atau WebP)." },
        },
      },
      keahlian: {
        jenis: "daftar",
        label: "Label keahlian",
        petunjuk: "Tampil di bawah layar pertama dan di PDF.",
        judul: "nama",
        tambah: "Tambah label",
        maks: 6,
        butir: { nama: dua("Nama keahlian", 30, wajib) },
      },
      tools: { jenis: "kata", label: "Tools", maks: 300 },
      tentang: dua("Tentang", 400, { ...wajib, baris: 4, petunjuk: "Satu sampai tiga kalimat pendek, karena tulisannya besar. Selipkan gambar dengan [foto], [karya], [logo], atau [bentuk]. Tulis _kata_ untuk garis bawah titik-titik." }),
      pencapaianKet: dua("Kalimat pencapaian", 160, { petunjuk: "Tampil di bawah judul Pencapaian. Logo perusahaan yang namanya disebut di sini ikut tampil." }),
      pencapaian: {
        jenis: "daftar",
        label: "Pencapaian",
        petunjuk: "Video dengan jumlah tayangannya. Total semua dan total tiap segmen dihitung otomatis. Kalau kosong, bagiannya tidak tampil.",
        judul: "nama",
        sub: "tayangan",
        tambah: "Tambah video",
        maks: 12,
        butir: {
          gambar: { jenis: "foto", label: "Sampul", petunjuk: "Pakai gambar tegak, misalnya 720 x 1280. Kalau kosong, videonya tidak tampil dan hanya angkanya yang dihitung." },
          nama: dua("Judul video", 80, wajib),
          segmen: teks("Segmen", 40, { petunjuk: "Contoh: MSI Class. Video dengan segmen yang sama dijumlahkan jadi satu." }),
          tayangan: teks("Jumlah tayangan", 12, { petunjuk: "Contoh: 24.3k, 1m, atau 5,144" }),
          video: { jenis: "tautan", video: true, label: "Link video", petunjuk: "Link Drive atau media sosial terbuka di tab baru. Video yang sudah ada di situs diputar langsung. Kalau kosong, hanya sampulnya yang tampil." },
        },
      },
      tempat: {
        jenis: "daftar",
        label: "Daftar tempat",
        petunjuk: "Pilihan untuk kolom Tempat di tiap karya. Kalau namanya diganti, pilih ulang di karyanya.",
        judul: "nama",
        tambah: "Tambah tempat",
        maks: 12,
        butir: { nama: dua("Nama tempat atau klien", 40, wajib) },
      },
      karya: {
        jenis: "daftar",
        label: "Karya",
        petunjuk: "Tampil di dua baris yang berjalan, bergantian menurut urutan di sini. Kalau upload banyak, simpan beberapa gambar dulu.",
        judul: "nama",
        sub: "ket",
        tambah: "Tambah karya",
        maks: 40,
        butir: {
          gambar: { jenis: "foto", label: "Gambar", wajib: true },
          video: { jenis: "tautan", video: true, label: "Link video", petunjuk: "Kosongkan kalau karyanya gambar. Kalau diisi, gambar di atas jadi sampulnya." },
          nama: dua("Nama karya", 80, wajib),
          ket: dua("Tempat atau klien", 160, { pilihDari: "tempat", petunjuk: "Tampil di bawah nama karyanya." }),
          peran: dua("Peran", 80, { petunjuk: "Contoh: Desain visual dan layout. Tampil di samping tempatnya." }),
          tujuan: dua("Tujuan desain", 300, { baris: 3, petunjuk: "Hanya tampil di PDF. Satu atau dua kalimat: dibuat untuk apa dan untuk siapa." }),
          tools: { jenis: "kata", label: "Tools karya ini", maks: 200, petunjuk: "Hanya tampil di PDF." },
        },
      },
    },
  },
  beranda: {
    nama: "Beranda",
    pesan: "Bagian paling atas portofolio: foto, nama, judul besar, dan deretan logo.",
    skema: {
      nama: teks("Nama lengkap", 80, { ...wajib, petunjuk: "Tulisan besar di belakang foto, dan di bagian bawah situs." }),
      panggilan: teks("Nama panggilan", 20, { ...wajib, petunjuk: "Tampil di navbar, di samping foto." }),
      judulSitus: teks("Nama situs", 60, { ...wajib, petunjuk: "Tampil di tab browser dan hasil Google." }),
      foto: {
        jenis: "foto",
        label: "Foto",
        petunjuk: "Pakai foto setengah badan tanpa latar (PNG atau WebP). Wajahnya di tengah atas.",
        wajib: true,
      },
      judul: {
        jenis: "daftar",
        label: "Judul besar",
        petunjuk: "Tiga baris. Baris kedua dan ketiga berjalan di rel, baris pertama hanya dibaca mesin pencari. Klik barisnya untuk mengganti tulisan dan fontnya.",
        judul: "utama",
        tambah: "",
        maks: 3,
        tetap: 3,
        butir: {
          awal: dua("Bagian abu-abu", 40),
          awalFont: font("Font bagian abu-abu"),
          utama: dua("Bagian yang menonjol", 40, wajib),
          utamaFont: font("Font bagian yang menonjol"),
        },
      },
      statusAktif: {
        jenis: "centang",
        saklar: true,
        label: "Status kerja",
        petunjuk: "Tulisan dengan saklar hijau di layar pertama, misalnya Terbuka untuk kerja sama. Tampil juga di Tentang Graphic Designer. Matikan kalau sedang tidak menerima kerjaan.",
      },
      status: dua("Tulisan status", 40, { ...wajib, saat: { kolom: "statusAktif", nilai: true } }),
      tagline: dua("Deskripsi situs", 200, { ...wajib, baris: 2, petunjuk: "Tampil di hasil Google dan saat link situs dibagikan." }),
      judulLogo: dua("Judul deretan logo", 100, { petunjuk: "Tampil di atas deretan logo." }),
      perusahaan: {
        jenis: "daftar",
        label: "Deretan logo",
        petunjuk: "Tempat magang atau klien. Logo proyek ikut di belakangnya, diatur di menu Proyek.",
        judul: "nama",
        tambah: "Tambah logo",
        maks: 12,
        butir: {
          nama: teks("Nama", 40, wajib),
          logo: {
            jenis: "gambar",
            label: "Logo",
            petunjuk: "Boleh kosong. Logo merek terkenal muncul otomatis.",
          },
        },
      },
      judulProyek: dua("Judul bagian proyek", 100, { ...wajib, petunjuk: "Tampil di atas kartu proyek." }),
      pesanProyek: dua("Kalimat di bawah judul proyek", 200, { baris: 2, petunjuk: "Kosongkan kalau tidak perlu." }),
    },
  },
  tentang: {
    nama: "Tentang",
    pesan: "Bio, kemampuan teknis, dan keahlian yang tampil di beranda.",
    skema: {
      judul: dua("Judul bagian", 60, wajib),
      bio: dua("Bio", 3000, { ...wajib, baris: 9, petunjuk: "Untuk paragraf baru, tekan Enter dua kali." }),
      judulKemampuan: dua("Judul kemampuan teknis", 60, wajib),
      kelompokSkill: {
        jenis: "daftar",
        label: "Kemampuan teknis",
        petunjuk: "Dikelompokkan, misalnya Tools desain atau Pengembangan web.",
        judul: "nama",
        tambah: "Tambah kelompok",
        maks: 8,
        butir: {
          nama: dua("Nama kelompok", 60, wajib),
          isi: {
            jenis: "kata",
            label: "Isi kelompok",
            maks: 500,
            wajib: true,
          },
        },
      },
      judulKontribusi: dua("Judul grafik GitHub", 60, {
        ...wajib,
        petunjuk: "Grafiknya diambil otomatis dari link GitHub di menu Kontak.",
      }),
      judulKeahlian: dua("Judul keahlian", 100, wajib),
      pesanKeahlian: dua("Kalimat pembuka keahlian", 300, { baris: 2 }),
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
    pesan: "Magang, pekerjaan, dan proyek freelance.",
    skema: kegiatan("Tambah pengalaman", "Tempat kerja", "Kota"),
  },
  organisasi: {
    nama: "Organisasi & Event",
    pesan: "Organisasi dan acara yang pernah diikuti.",
    skema: kegiatan("Tambah organisasi atau event", "Nama organisasi atau event", "Kota"),
  },
  kuliah: {
    nama: "Proyek Kuliah",
    pesan: "Daftar singkat di samping Pengalaman. Gambar dan detail proyek diatur di menu Proyek.",
    skema: kegiatan("Tambah proyek kuliah", "Nama proyek", "Keterangan"),
  },
  kontak: {
    nama: "Kontak",
    pesan: "Bagian paling bawah situs: ajakan kerja sama, email, media sosial, dan CV.",
    skema: {
      judul: dua("Judul ajakan", 100, wajib),
      pesan: dua("Kalimat ajakan", 300, { baris: 2 }),
      email: { jenis: "email", label: "Email", petunjuk: "Tujuan semua tombol email di situs.", wajib: true },
      github: { jenis: "tautan", label: "GitHub", petunjuk: "Grafik kontribusi di Tentang diambil dari akun ini." },
      linkedin: { jenis: "tautan", label: "LinkedIn", petunjuk: "Link yang kosong tidak tampil di situs." },
      instagram: { jenis: "tautan", label: "Instagram", petunjuk: "Link yang kosong tidak tampil di situs." },
      cv: { jenis: "pdf", label: "CV UI/UX", petunjuk: PETUNJUK_CV },
      cvWeb: { jenis: "pdf", label: "CV Web Dev", petunjuk: PETUNJUK_CV },
      cvGrafis: {
        jenis: "pdf",
        label: "CV Graphic Designer",
        petunjuk: PETUNJUK_CV,
      },
    },
  },
}

/** Isi menu Halaman Graphic Designer, dibagi menurut bagian di situs. */
export const KELOMPOK_GRAFIS = [
  { id: "hero", nama: "Hero", pesan: "Foto, nama panggilan, dan status kerja diambil dari menu Beranda di UI/UX & Web Dev.", kolom: ["judul", "nama"] },
  { id: "perusahaan", nama: "Perusahaan", kolom: ["perusahaan"] },
  { id: "keahlian", nama: "Keahlian", kolom: ["keahlian", "tools"] },
  { id: "tentang", nama: "Tentang", kolom: ["tentang"] },
  { id: "pencapaian", nama: "Pencapaian", kolom: ["pencapaianKet", "pencapaian"] },
  { id: "karya", nama: "Karya", kolom: ["tempat", "karya"] },
] as const satisfies { id: string; nama: string; pesan?: string; kolom: (keyof IsiSitus["grafis"])[] }[]
export type KelompokGrafis = (typeof KELOMPOK_GRAFIS)[number]["id"]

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
      if (k.video && /^\/[\w/-]+\.mp4$/.test(isi)) return isi
      if (isi && (!URL.canParse(isi) || !/^https?:$/.test(new URL(isi).protocol)))
        throw salah("harus diawali https://.")
      return isi
    }
    case "centang":
      return v === true
    case "font":
      if (!(k.tulisan ? FONT_TULISAN : FONT).some((f) => f.id === v)) throw salah("tidak dikenal.")
      return v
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
      if (!k.wajib && !src && nomor === undefined) return { src: "", width: 0, height: 0 }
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
    if (k.jenis === "foto") return objek(v).src ? [String(objek(v).src)] : []
    if (k.jenis === "daftar") return (v as unknown[]).flatMap((b) => alamatBerkas(k.butir, b))
    return []
  })
}
