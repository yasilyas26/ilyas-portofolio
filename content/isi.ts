import type { Locale } from "@/content/site"

export type DuaBahasa = Record<Locale, string>

export type Kegiatan = {
  tempat: string
  /** Kota, atau keterangan lain seperti "Tugas kuliah". */
  kota: DuaBahasa
  /** Masih berlangsung: titiknya berdenyut. */
  berjalan: boolean
  peran: { posisi: DuaBahasa; waktu: DuaBahasa }[]
}

/** Isi situs yang diedit dari /26. Bentuk formulirnya ada di lib/skema-isi.ts. */
export type IsiSitus = {
  /** Berlaku di seluruh situs. `font` adalah id di content/font.ts. */
  tampilan: { font: string }
  /** Kartu di layar pilih portofolio. Yang mati jadi abu-abu, tidak bisa dibuka, dan memakai status dan pesannya. */
  portofolio: {
    /** Judul layar pertama, tiga potong dengan gaya berbeda. */
    judulAwal: DuaBahasa
    judulAwalFont: string
    judulMiring: DuaBahasa
    judulMiringFont: string
    judulAksen: DuaBahasa
    judulAksenFont: string
    uiuxAktif: boolean
    /** Tampil di situs Indonesia, lalu di situs Inggris. */
    uiuxGambar: string
    uiuxGambarEn: string
    uiuxKeterangan: DuaBahasa
    uiuxStatus: DuaBahasa
    uiuxPesan: DuaBahasa
    grafisAktif: boolean
    grafisGambar: string
    grafisKeterangan: DuaBahasa
    grafisStatus: DuaBahasa
    grafisPesan: DuaBahasa
  }
  /** Halaman sementara portofolio Graphic Designer. */
  grafis: { judul: DuaBahasa; pesan: DuaBahasa }
  beranda: {
    nama: string
    namaFont: string
    /** Nama pendek di navbar. */
    panggilan: string
    /** Judul tab di beranda, dan akhiran judul tab di halaman lain. */
    judulSitus: string
    foto: { src: string; width: number; height: number }
    /** Tiga baris judul hero: bagian abu-abu, lalu bagian yang menonjol. Fontnya id di FONT_TULISAN. */
    judul: { awal: DuaBahasa; awalFont: string; utama: DuaBahasa; utamaFont: string }[]
    statusAktif: boolean
    status: DuaBahasa
    tagline: DuaBahasa
    judulLogo: DuaBahasa
    /** Diikuti proyek yang punya logo. Logo kosong dicari di Simple Icons. */
    perusahaan: { nama: string; logo: string }[]
    judulProyek: DuaBahasa
  }
  tentang: {
    judul: DuaBahasa
    judulKemampuan: DuaBahasa
    judulKontribusi: DuaBahasa
    /** Paragraf dipisah satu baris kosong. */
    bio: DuaBahasa
    kelompokSkill: { nama: DuaBahasa; isi: string[] }[]
    judulKeahlian: DuaBahasa
    pesanKeahlian: DuaBahasa
    keahlian: { nama: DuaBahasa; isi: DuaBahasa }[]
  }
  pengalaman: { judul: DuaBahasa; daftar: Kegiatan[] }
  organisasi: { judul: DuaBahasa; daftar: Kegiatan[] }
  kuliah: { judul: DuaBahasa; daftar: Kegiatan[] }
  kontak: {
    email: string
    github: string
    linkedin: string
    instagram: string
    judul: DuaBahasa
    pesan: DuaBahasa
    /** CV UI/UX. Dua CV lainnya di bawah, daftarnya di daftarCv. */
    cv: string
    cvWeb: string
    cvGrafis: string
  }
}

/** Semua CV, termasuk yang belum diunggah (`href` kosong). */
export const daftarCv = (kontak: IsiSitus["kontak"]) => [
  { nama: "UI/UX", href: kontak.cv, file: "CV-UIUX.pdf" },
  { nama: "Web Dev", href: kontak.cvWeb, file: "CV-Web-Dev.pdf" },
  { nama: "Graphic Designer", href: kontak.cvGrafis, file: "CV-Graphic-Designer.pdf" },
]

const dua = (id: string, en = id): DuaBahasa => ({ id, en })

const kegiatan = (
  tempat: string,
  kota: DuaBahasa,
  peran: [posisi: DuaBahasa, waktu: DuaBahasa][],
  berjalan = false,
): Kegiatan => ({
  tempat,
  kota,
  berjalan,
  peran: peran.map(([posisi, waktu]) => ({ posisi, waktu })),
})

const TUGAS = dua("Tugas kuliah", "University project")

// Isi awal. Setelah sebuah bagian disimpan dari /26, yang dipakai adalah data tersimpan.
export const isiBawaan: IsiSitus = {
  tampilan: { font: "satoshi" },
  portofolio: {
    judulAwal: dua("Mau lihat", "Which"),
    judulAwalFont: "",
    judulMiring: dua("portofolio", "portfolio"),
    judulMiringFont: "cormorant",
    judulAksen: dua("yang mana?", "do you want to see?"),
    judulAksenFont: "",
    uiuxAktif: true,
    uiuxGambar: "/map/uiux-id.webp",
    uiuxGambarEn: "/map/uiux-en.webp",
    uiuxKeterangan: dua("Aplikasi dan website", "Apps and websites"),
    uiuxStatus: dua("Segera kembali", "Back soon"),
    uiuxPesan: dua("Sedang diperbarui", "Being updated"),
    grafisAktif: false,
    grafisGambar: "/map/grafis.webp",
    grafisKeterangan: dua("Desain grafis", "Graphic design"),
    grafisStatus: dua("Segera hadir", "Coming soon"),
    grafisPesan: dua("Under construction"),
  },
  grafis: {
    judul: dua("Under Construction"),
    pesan: dua(
      "Portofolio desain grafis saya masih disiapkan. Sementara itu, silakan lihat karya UI/UX dan web saya.",
      "My graphic design portfolio is still being prepared. In the meantime, have a look at my UI/UX and web work.",
    ),
  },
  beranda: {
    nama: "Muhammad Ilyas Fakhri Prasetyo",
    namaFont: "geist-mono",
    panggilan: "Ilyas",
    judulSitus: "Ilyas's Portfolio",
    foto: { src: "/ilyas.webp", width: 772, height: 882 },
    judul: [
      { awal: dua("Hai, saya", "Hi, I'm"), awalFont: "", utama: dua("Ilyas!"), utamaFont: "cormorant" },
      { awal: dua("Seorang", "I'm a"), awalFont: "", utama: dua("UI/UX Designer"), utamaFont: "" },
      { awal: dua("dan", "and"), awalFont: "", utama: dua("Web Developer."), utamaFont: "" },
    ],
    statusAktif: true,
    status: dua("Terbuka untuk kerja sama", "Open to work"),
    tagline: dua(
      "Saya merancang aplikasi yang langsung dimengerti sejak pertama dibuka. Saya juga bisa membangunnya, jadi hasil akhirnya sesuai dengan desainnya.",
      "I design apps that make sense the first time you open them. I can build them too, so the finished product matches the design.",
    ),
    judulLogo: dua(
      "Tempat saya magang dan proyek yang saya buat",
      "Where I've interned and what I've built",
    ),
    perusahaan: [
      { nama: "MSI", logo: "/perusahaan/msi.webp" },
      { nama: "Dewarangga", logo: "/perusahaan/dewarangga.webp" },
      { nama: "Senimedia", logo: "/perusahaan/senimedia.webp" },
    ],
    judulProyek: dua("Yang sudah saya rancang dan bangun", "Things I've designed and built"),
  },
  tentang: {
    judul: dua("Tentang", "About"),
    judulKemampuan: dua("Kemampuan teknis", "Technical skills"),
    judulKontribusi: dua("Kontribusi GitHub", "GitHub contributions"),
    bio: dua(
      `Saya mahasiswa Teknologi Rekayasa Multimedia yang berfokus pada perancangan UI/UX serta pengembangan web dan perangkat lunak.

Saya memulai karier di bidang desain grafis. Sejak akhir 2021, saya telah menjalani tiga program magang di bidang desain dan komunikasi, terakhir di PT MSI Computer Indonesia. Sejak 2023, saya juga menerima proyek sebagai pekerja lepas.

Dari desain grafis, saya memperluas keahlian ke UI/UX, kemudian ke pengembangan web. Dengan latar belakang tersebut, saya dapat menangani sebuah aplikasi dari tahap perancangan hingga siap digunakan.

Saya cepat mempelajari hal baru, terbiasa bekerja dengan sigap, dan berinisiatif menyelesaikan pekerjaan yang perlu ditangani.`,
      `I'm a Multimedia Engineering Technology student focused on UI/UX design and on web and software development.

I started my career in graphic design. Since late 2021, I've completed three internships in design and communication, most recently at PT MSI Computer Indonesia. I've also taken on freelance projects since 2023.

From graphic design, I expanded into UI/UX and then web development. With that background, I can take an application from the design stage through to a finished, usable product.

I learn quickly, work efficiently, and take the initiative when something needs to be done.`,
    ),
    kelompokSkill: [
      {
        nama: dua("UI/UX"),
        isi: ["User Journey Map", "User Flow", "High-Fidelity Design", "Interactive Prototype", "Usability Testing", "Maze"],
      },
      {
        nama: dua("Tools desain", "Design tools"),
        isi: ["Figma", "Adobe Illustrator", "Adobe Photoshop"],
      },
      {
        nama: dua("Pengembangan web", "Web development"),
        isi: [
          "PHP",
          "Laravel",
          "JavaScript",
          "TypeScript",
          "React",
          "Next.js",
          "Tailwind CSS",
          "Alpine.js",
          "MySQL",
          "PostgreSQL",
          "Git",
        ],
      },
    ],
    judulKeahlian: dua("Yang bisa saya kerjakan", "What I can do"),
    pesanKeahlian: dua(
      "Saya suka mencoba hal yang belum pernah saya lakukan. Itu yang membawa saya dari desain grafis ke UI/UX dan membangun web.",
      "I like trying things I've never done before. That's what took me from graphic design to UI/UX and building web apps.",
    ),
    keahlian: [
      {
        nama: dua("Desain UI/UX", "UI/UX design"),
        isi: dua(
          "Merancang alur dan tampilan aplikasi sebelum ditulis menjadi kode, seperti di Polang dan OmniSUS.",
          "Designing the flow and interface of an app before writing the code, as I did for Polang and OmniSUS.",
        ),
      },
      {
        nama: dua("Web fullstack", "Fullstack web"),
        isi: dua(
          "Membangun web dari halaman, database, sampai pembayaran online, dengan Laravel atau Next.js.",
          "Building the pages, the database, and online payments, with Laravel or Next.js.",
        ),
      },
      {
        nama: dua("Desain grafis, motion, dan video", "Graphic, motion, and video"),
        isi: dua(
          "Mengerjakan desain grafis, motion, dan video untuk perusahaan, klien lepas, dan acara kampus.",
          "Producing graphic design, motion, and video for companies, freelance clients, and campus events.",
        ),
      },
    ],
  },
  pengalaman: {
    judul: dua("Pengalaman", "Experience"),
    daftar: [
      kegiatan("PT MSI Computer Indonesia", dua("Jakarta"), [
        [dua("Graphic Designer Intern"), dua("Feb - Agu 2026", "Feb - Aug 2026")],
      ]),
      kegiatan(
        "Freelance",
        dua("Jakarta"),
        [
          [
            dua("Graphic Designer, Motion Designer & Video Editor"),
            dua("Jun 2023 - Sekarang", "Jun 2023 - Present"),
          ],
        ],
        true,
      ),
      kegiatan("CV Pharmaskin Solutions", dua("Bogor"), [
        [dua("Marketing Communication Intern"), dua("Apr - Jun 2022")],
      ]),
      kegiatan("PT Sistem Manajemen Dewarangga", dua("Bekasi"), [
        [dua("Graphic Designer Intern"), dua("Des 2021 - Mar 2022", "Dec 2021 - Mar 2022")],
      ]),
    ],
  },
  organisasi: {
    judul: dua("Organisasi & Event", "Organisations & Events"),
    daftar: [
      kegiatan("HIMEDIA", dua("Jakarta"), [
        [
          dua("Ketua Divisi Kominfo", "Head of Communication and Information Division"),
          dua("Jan 2025 - Jan 2026"),
        ],
        [
          dua("Anggota Divisi Kominfo", "Member of Communication and Information Division"),
          dua("Jan 2024 - Jan 2025"),
        ],
      ]),
      kegiatan(
        "Multimedia Art Exhibition 11 (Senimedia)",
        dua("Jakarta"),
        [[dua("UI/UX Designer"), dua("Nov 2025")]],
      ),
      kegiatan("iMedia Event", dua("Jakarta"), [
        [
          dua("Ketua Divisi Publikasi dan Dokumentasi", "Head of Publication and Documentation Division"),
          dua("Mei - Agu 2024", "May - Aug 2024"),
        ],
      ]),
      kegiatan("AMUBA 11", dua("Depok"), [
        [
          dua("Anggota Divisi Publikasi dan Dokumentasi", "Member of Publication and Documentation Division"),
          dua("Feb - Mei 2024", "Feb - May 2024"),
        ],
      ]),
    ],
  },
  kuliah: {
    judul: dua("Proyek Kuliah", "University Projects"),
    daftar: [
      kegiatan("OmniSUS", TUGAS, [
        [
          dua("Desain dan pengembangan web", "Design and web development"),
          dua("Nov - Des 2026", "Nov - Dec 2026"),
        ],
      ]),
      kegiatan("MieGacoy", TUGAS, [
        [dua("Fullstack Developer"), dua("Okt - Nov 2026", "Oct - Nov 2026")],
      ]),
      // Waktunya belum diisi, jadi yang tampil hanya "Tugas kuliah".
      kegiatan("Polang", TUGAS, [[dua("UI/UX Designer"), dua("")]]),
      kegiatan("NusaLore", TUGAS, [[dua("UI/UX Designer"), dua("")]]),
    ],
  },
  kontak: {
    email: "m.ilyasfakhri@gmail.com",
    github: "https://github.com/yasilyas26",
    linkedin: "https://www.linkedin.com/in/muhammad-ilyas-fakhri-prasetyo/",
    instagram: "",
    judul: dua("Tertarik bekerja sama?", "Want to work together?"),
    pesan: dua(
      "Saya terbuka untuk pekerjaan dan proyek lepas. Kirim email, atau sapa saya di LinkedIn.",
      "I'm open to jobs and freelance projects. Send me an email, or say hi on LinkedIn.",
    ),
    cv: "",
    cvWeb: "",
    cvGrafis: "",
  },
}
