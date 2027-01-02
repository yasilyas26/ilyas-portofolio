import type { Locale } from "@/content/site"

/** Pilihan kategori, sama di kedua bahasa. Urutannya dipakai di tombol filter. */
export const KATEGORI = ["UI/UX", "Fullstack", "Design"] as const
export type Kategori = (typeof KATEGORI)[number]

/** Status pengerjaan. Tulisannya ada di content/site.ts. */
export const STATUS = ["selesai", "berjalan", "konsep"] as const
export type Status = (typeof STATUS)[number]

/** Panjang daftar teknologi satu proyek, dalam huruf. */
export const MAKS_TEKNOLOGI = 500

export const MAKS_GALERI = 24
export const MAKS_KET_GALERI = 600
export const MAKS_JUDUL_GALERI = 100

/** Tempat gambar di case study UI/UX. Urutannya sama dengan di halaman. */
export const TEMPAT_GAMBAR = ["keputusan", "proses", "layar"] as const
export type TempatGambar = (typeof TEMPAT_GAMBAR)[number]

/** Bagian teks di case study UI/UX. Judulnya ada di content/site.ts. */
export const BAGIAN_KASUS = ["masalah", "bagianSaya", "keputusan", "proses", "layar", "hasil"] as const
export type BagianKasus = (typeof BAGIAN_KASUS)[number]

export type GambarGaleri = {
  src: string
  width: number
  height: number
  ket: Record<Locale, string>
  /** Hanya dipakai di susunan UI/UX. Tanpa tempat, gambarnya masuk ke layar. */
  tempat?: TempatGambar
  judul?: Record<Locale, string>
}

export type Proyek = {
  id: string
  /** false: disembunyikan dari situs lewat tombol di /26. */
  tampil?: boolean
  /** Boleh kosong. */
  status?: Status
  nama: string
  href: string
  gambar: string
  /** Boleh kosong. */
  logo: string
  /** false: logonya tidak ikut di deretan logo di beranda. */
  deretan?: boolean
  kategori: Kategori[]
  teknologi: string[]
  ringkasan: Record<Locale, string>
  // Untuk halaman case study. Boleh kosong.
  peran: Record<Locale, string>
  konteks: Record<Locale, string>
  /** "## " di awal baris jadi subjudul, "- " jadi daftar. */
  cerita: Record<Locale, string>
  /** "uiux": halamannya memakai kasus, bukan cerita. "bebas": sengaja dikembalikan ke cerita. */
  susunan?: "uiux" | "bebas"
  /** Baris keputusan dan proses ditulis "Judul: penjelasan". */
  kasus?: Partial<Record<BagianKasus, Record<Locale, string>>>
  galeri: GambarGaleri[]
}

// Proyek awal. Setelah ada perubahan dari /26, yang dipakai adalah data tersimpan.
export const proyekBawaan: (Omit<Proyek, "galeri"> & Partial<Pick<Proyek, "galeri">>)[] = [
  {
    id: "miegacoy",
    nama: "MieGacoy",
    href: "https://miegacoy.online/",
    gambar: "/proyek/miegacoy.jpg",
    logo: "/proyek/miegacoy-logo.webp",
    kategori: ["Fullstack"],
    teknologi: ["Laravel", "Tailwind CSS", "Alpine.js", "Midtrans"],
    ringkasan: {
      id: "Aplikasi pemesanan restoran lewat QR di meja. Pengunjung memilih menu dan membayar dari HP, staf memproses pesanan, dan admin mengelola menu, meja, serta transaksi.",
      en: "A restaurant ordering app that starts from a QR code on the table. Guests pick a menu and pay on their phone, staff process the orders, and admins manage menus, tables, and transactions.",
    },
    peran: { id: "Fullstack Developer", en: "Fullstack Developer" },
    konteks: { id: "Proyek kelompok", en: "Group project" },
    cerita: {
      id: `## Masalah
Di restoran, pengunjung sering harus menunggu pelayan hanya untuk memesan dan membayar.

## Solusi
MieGacoy memindahkan proses itu ke HP pengunjung. Mereka cukup scan QR di meja, memilih menu, lalu membayar, tanpa harus membuat akun. Pesanannya masuk ke papan pesanan karyawan.

## Peran
Proyek ini dikerjakan berdua. Pengembangan webnya dikerjakan sendiri, sedangkan UI/UX dirancang oleh rekan satu tim.

## Yang dibangun
- Pengunjung: scan QR meja, pilih menu beserta level pedas dan topping, bayar, lalu pantau status pesanan.
- Karyawan: papan pesanan yang diperbarui otomatis, dari belum dibuat sampai selesai, termasuk pencatatan refund.
- Admin: kelola menu, kategori, opsi, meja dan kode QR-nya, serta transaksi.

## Fitur
- Notifikasi pembayaran bertanda tangan: pesanan baru dianggap lunas setelah ada notifikasi dari server Midtrans yang tanda tangannya cocok.
- Hitung ulang di server: total harga selalu dihitung lagi di server, bukan diambil dari browser.
- Akses khusus pemesan: halaman pesanan hanya bisa dibuka oleh orang yang memesan.`,
      en: `## Problem
Restaurant guests often have to wait for a server just to order and pay.

## Solution
MieGacoy moves that process to the guest's phone. They scan the QR code on the table, pick a menu, and pay, with no account needed. The order then shows up on the staff's order board.

## Role
This was a two-person project. The web app was built solo, and a teammate designed the UI/UX.

## What was built
- Guests: scan the table's QR code, pick a menu with spice levels and toppings, pay, then follow the order status.
- Staff: an order board that refreshes automatically, from not started to done, with refund records.
- Admins: manage menus, categories, options, tables and their QR codes, and transactions.

## Features
- Signed payment notifications: an order only counts as paid after a notification from Midtrans' server with a matching signature.
- Recalculating on the server: totals are always worked out again on the server, not taken from the browser.
- Access for the guest who ordered: an order page only opens for the person who placed the order.`,
    },
  },
  {
    id: "omnisus",
    nama: "OmniSUS",
    href: "https://omnisus.vercel.app/",
    gambar: "/proyek/omnisus.jpg",
    logo: "/proyek/omnisus-logo.webp",
    kategori: ["UI/UX", "Fullstack"],
    teknologi: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
    ringkasan: {
      id: "Penilaian kesehatan internal UMKM lewat kuesioner pemilik dan karyawan. Hasilnya berupa skor per faktor dan gap persepsi di antara keduanya, dengan jawaban karyawan tetap anonim.",
      en: "An internal health assessment for small businesses, based on questionnaires for owners and employees. It gives a score per factor and the perception gap between them, while employee answers stay anonymous.",
    },
    peran: { id: "Desain dan pengembangan web", en: "Design and web development" },
    konteks: { id: "Tugas kuliah, dikerjakan sendiri", en: "University project, solo" },
    cerita: {
      id: `## Masalah
Pemilik UMKM jarang punya cara terstruktur untuk mengevaluasi kondisi internal usahanya. Persepsi mereka juga sering berbeda dari yang dialami karyawan, dan perbedaan itu jarang terlihat.

## Solusi
OmniSUS memberi pemilik dan karyawan kuesioner masing-masing, lalu membandingkan hasilnya. Pemilik bisa melihat faktor mana yang lemah dan di mana persepsinya berbeda dari karyawan, sementara jawaban karyawan tetap anonim.

## Peran
Proyek ini dikerjakan sendiri, dari rancangan sampai online.

## Yang dibangun
- Pemilik mendaftarkan usaha, mengundang karyawan lewat tautan, lalu membuka periode penilaian.
- Pemilik dan karyawan mengisi kuesioner masing-masing.
- Hasilnya berupa skor 0 sampai 100 di enam faktor, kategori kesehatan, dan gap persepsi antara pemilik dan karyawan.

## Fitur
- Batas minimal responden: rata-rata karyawan baru tampil kalau minimal tiga orang sudah mengisi, dan jawaban per orang tidak ditampilkan ke pemilik.
- Tautan undangan: karyawan membuat kata sandinya sendiri lewat tautan yang dikirim pemilik.
- Hasil permanen: saat periode ditutup, hasilnya disimpan dan tidak berubah lagi.`,
      en: `## Problem
Small business owners rarely have a structured way to evaluate how their business is doing internally. Their view also often differs from what employees experience, and that gap is rarely visible.

## Solution
OmniSUS gives owners and employees their own questionnaires, then compares the results. Owners can see which factors are weak and where their view differs from their employees', while employee answers stay anonymous.

## Role
This was a solo project, from design to deployment.

## What was built
- Owners register their business, invite employees with a link, then open an assessment period.
- Owners and employees each fill in their own questionnaire.
- The result is a 0 to 100 score across six factors, a health category, and the perception gap between owner and employees.

## Features
- Minimum number of responses: employee averages only appear once at least three people have responded, and owners are not shown individual answers.
- Invitation links: employees set their own password through a link sent by the owner.
- Permanent results: when a period closes, its results are stored and no longer change.`,
    },
  },
  {
    id: "luma",
    deretan: false,
    nama: "Luma",
    href: "https://luma-app-3d8b7.web.app/",
    gambar: "/proyek/luma.jpg",
    logo: "/proyek/luma-logo.webp",
    kategori: ["Fullstack"],
    teknologi: ["Flutter", "Dart", "Firebase", "The Movie Database"],
    ringkasan: {
      id: "Aplikasi voting film untuk nonton bareng. Teman bergabung ke room dengan kode 5 digit, mengusulkan film, lalu memilih dengan menggeser kartu sampai ada satu pemenang.",
      en: "A film voting app for movie nights. Friends join a room with a 5-digit code, suggest films, then swipe cards to vote until there is one winner.",
    },
    peran: { id: "Fullstack Developer", en: "Fullstack Developer" },
    konteks: { id: "Tugas kuliah, proyek kelompok", en: "University group project" },
    cerita: {
      id: `## Masalah
Memilih satu film untuk ditonton bareng sering lama. Pilihannya terlalu banyak, selera tiap orang berbeda, dan obrolannya sering berakhir di kata "terserah".

## Solusi
Luma mengumpulkan usulan film di satu room, lalu semua anggota memilih dari daftar yang sama. Hasilnya langsung terlihat oleh semua anggota.

## Peran
Proyek ini dikerjakan berkelompok. Pengembangan aplikasinya dikerjakan sendiri, dari tampilan sampai database, sedangkan UI/UX dirancang oleh rekan satu tim.

## Yang dibangun
- Akun: masuk dengan email atau Google, verifikasi email, atur ulang kata sandi, dan hapus akun.
- Room: host mengatur genre, platform, rentang tahun, dan batas anggota, lalu membagikan kodenya.
- Pilihan film: tiap anggota mengusulkan dua film dari data TMDB, lengkap dengan rating dan ulasan.
- Voting: geser kanan untuk memilih, geser kiri untuk melewati, lalu hasilnya bisa dibagikan sebagai gambar.

## Fitur
- Langsung tersinkron: anggota, pilihan film, dan suara diperbarui di semua perangkat tanpa memuat ulang.
- Aturan akses di database: satu anggota hanya punya satu suara, dan daftar film terkunci begitu voting dimulai.
- Hasil seri: anggota bisa memilih ulang di room yang sama, tanpa membuat room baru.
- Saat koneksi putus: aplikasi memberi tahu pengguna, lalu tersambung lagi otomatis.`,
      en: `## Problem
Picking one film to watch together often takes a while. There are too many options, everyone has different taste, and the conversation often ends with "anything is fine".

## Solution
Luma collects film suggestions in one room, then every member votes on the same list. Everyone sees the result right away.

## Role
This was a group project. The app was developed solo, from the interface to the database, and a teammate designed the UI/UX.

## What was built
- Accounts: sign in with email or Google, email verification, password reset, and account deletion.
- Rooms: the host sets genres, platforms, a year range, and a member limit, then shares the code.
- Film picks: each member suggests two films from TMDB data, with ratings and reviews.
- Voting: swipe right to vote, swipe left to skip, then share the result as an image.

## Features
- Live sync: members, film picks, and votes update on every device without reloading.
- Access rules in the database: each member has only one vote, and the film list locks once voting starts.
- Ties: members can pick again in the same room, without creating a new one.
- Lost connection: the app lets people know, then reconnects automatically.`,
    },
    galeri: [
      {
        src: "/proyek/layar/luma-beranda.webp",
        width: 824,
        height: 1782,
        ket: { id: "Beranda, saat kode room yang dimasukkan tidak ditemukan", en: "Home, when the room code entered is not found" },
      },
      {
        src: "/proyek/layar/luma-buat-room.webp",
        width: 824,
        height: 1782,
        ket: { id: "Membuat room dengan filter genre, platform, dan tahun", en: "Creating a room with genre, platform, and year filters" },
      },
      {
        src: "/proyek/layar/luma-cari-film.webp",
        width: 824,
        height: 1782,
        ket: { id: "Mencari film sesuai filter room", en: "Searching for films within the room filters" },
      },
      {
        src: "/proyek/layar/luma-ruang-tunggu.webp",
        width: 824,
        height: 1782,
        ket: { id: "Room dengan kode, pilihan film, dan status anggota", en: "The room, with its code, film picks, and member status" },
      },
      {
        src: "/proyek/layar/luma-mulai-voting.webp",
        width: 824,
        height: 1782,
        ket: { id: "Konfirmasi sebelum voting dimulai lebih awal", en: "Confirmation before starting the vote early" },
      },
      {
        src: "/proyek/layar/luma-voting.webp",
        width: 824,
        height: 1782,
        ket: { id: "Voting dengan menggeser kartu film", en: "Voting by swiping the film card" },
      },
    ],
  },
  {
    id: "healitfy",
    deretan: false,
    nama: "Healitfy",
    href: "https://www.figma.com/proto/By5bKvBiKDMuYX3Kd96JkZ/Healitfy?node-id=2021-294&page-id=0%3A1&starting-point-node-id=2021%3A294&scaling=scale-down&content-scaling=fixed&show-proto-sidebar=0",
    gambar: "/proyek/healitfy.jpg",
    logo: "/proyek/healitfy-logo.webp",
    kategori: ["UI/UX"],
    teknologi: ["Figma"],
    ringkasan: {
      id: "Konsep aplikasi konsultasi dokter. Pasien mencari dokter, memesan jadwal, membayar, lalu mengobrol dengan dokter dan membuka hasil pemeriksaannya di satu tempat.",
      en: "A concept app for doctor consultations. Patients find a doctor, book a time, pay, then message the doctor and open their medical reports in one place.",
    },
    peran: { id: "UI/UX Designer", en: "UI/UX Designer" },
    konteks: { id: "Proyek mandiri, konsep", en: "Personal concept project" },
    cerita: {
      id: `## Tentang proyek ini
Healitfy adalah konsep yang saya buat sendiri, bukan pesanan klien. Dokter, pasien, dan datanya hanya contoh.

## Masalah
Untuk satu kali konsultasi, pasien harus mencari dokter, mencocokkan jadwal, membayar, dan menyimpan hasil pemeriksaan. Kalau semua itu dilakukan di tempat yang berbeda, prosesnya jadi merepotkan.

## Solusi
Healitfy menyatukan semua langkah itu di satu aplikasi. Pasien bisa mencari dokter, memesan jadwal yang kosong, membayar, mengobrol dengan dokter, dan membuka laporan medisnya tanpa berpindah tempat.

## Yang dirancang
- Perkenalan aplikasi, pendaftaran, masuk, verifikasi kode, dan atur ulang kata sandi.
- Pencarian dokter dengan filter, daftar per spesialisasi, dan profil dokter dengan jadwal kosongnya.
- Pemesanan, dari ringkasan biaya sampai pembayaran lewat QRIS, e-wallet, virtual account, atau kartu.
- Jadwal yang akan datang, selesai, dan dibatalkan, termasuk mengganti waktu.
- Pesan dan telepon dengan dokter, notifikasi, laporan medis, dan profil.

## Design thinking
- Empathize: saya melihat prosesnya dari sisi pasien, yang harus mencari dokter, mencocokkan jadwal, membayar, lalu menyimpan hasil pemeriksaan.
- Define: pasien butuh satu tempat untuk semua langkah itu, dengan biaya dan jadwal yang jelas sebelum membayar.
- Ideate: tombol pesan menyebut hari dan jam yang dipilih, jam yang terisi dicoret, metode pembayaran baru terbuka saat dipilih, dan pembatalan harus dikonfirmasi.
- Prototype: alurnya dirancang di Figma, dari pendaftaran sampai laporan medis, termasuk jadwal kosong dan pembayaran yang sedang diproses.`,
      en: `## About this project
Healitfy is a concept I made on my own, not client work. The doctors, the patient, and their data are only examples.

## Problem
For a single consultation, patients have to find a doctor, match schedules, pay, and keep their medical reports. When each step happens in a different place, the process becomes a hassle.

## Solution
Healitfy brings all of those steps into one app. Patients can find a doctor, book an open slot, pay, message the doctor, and open their medical reports without going anywhere else.

## What was designed
- App introduction, sign-up, login, code verification, and password reset.
- Doctor search with filters, a list for each specialty, and doctor profiles with their open slots.
- Booking, from the cost summary to payment by QRIS, e-wallet, virtual account, or card.
- Upcoming, completed, and canceled appointments, including rescheduling.
- Messages and calls with a doctor, notifications, medical reports, and a profile.

## Design thinking
- Empathize: I looked at the process from the patient's side: finding a doctor, matching schedules, paying, then keeping the medical reports.
- Define: patients need one place for all of those steps, with a clear cost and schedule before they pay.
- Ideate: the booking button names the chosen day and time, taken slots are crossed out, payment methods only expand when selected, and canceling needs confirmation.
- Prototype: the flow was designed in Figma, from sign-up to medical reports, including an empty schedule and a payment in progress.`,
    },
    galeri: [
      {
        src: "/proyek/layar/healitfy-tombol-pesan.webp",
        width: 780,
        height: 1698,
        tempat: "keputusan",
        judul: { id: "Tombol pesan menyebut hari dan jam", en: "The booking button names the day and time" },
        ket: { id: "Pasien bisa memastikan jadwal yang dipilih tepat sebelum memesan.", en: "Patients can confirm the slot they chose right before booking." },
      },
      {
        src: "/proyek/layar/healitfy-jam-terisi.webp",
        width: 780,
        height: 1698,
        tempat: "keputusan",
        judul: { id: "Jam yang terisi dicoret", en: "Taken slots are crossed out" },
        ket: { id: "Pasien langsung tahu jadwal mana yang masih kosong.", en: "Patients can see at once which times are still open." },
      },
      {
        src: "/proyek/layar/healitfy-pembayaran.webp",
        width: 780,
        height: 1698,
        tempat: "keputusan",
        judul: { id: "Metode pembayaran terbuka saat dipilih", en: "Payment methods expand when selected" },
        ket: { id: "Pilihannya tetap ringkas, dan rinciannya baru muncul waktu dibutuhkan.", en: "The list stays short, and details only appear when they are needed." },
      },
      {
        src: "/proyek/layar/healitfy-pembatalan.webp",
        width: 780,
        height: 1698,
        tempat: "keputusan",
        judul: { id: "Pembatalan harus dikonfirmasi", en: "Canceling needs confirmation" },
        ket: { id: "Janji temu tidak hilang karena salah tekan.", en: "An appointment is not lost to a wrong tap." },
      },
      {
        src: "/proyek/layar/healitfy-beranda.webp",
        width: 780,
        height: 1698,
        ket: { id: "Beranda dengan janji temu terdekat", en: "Home with the next appointment" },
      },
      {
        src: "/proyek/layar/healitfy-daftar-dokter.webp",
        width: 780,
        height: 1698,
        ket: { id: "Daftar dokter per spesialisasi", en: "Doctors by specialty" },
      },
      {
        src: "/proyek/layar/healitfy-berhasil.webp",
        width: 780,
        height: 1698,
        ket: { id: "Pemesanan berhasil", en: "Booking confirmed" },
      },
      {
        src: "/proyek/layar/healitfy-jadwal.webp",
        width: 780,
        height: 1698,
        ket: { id: "Jadwal yang akan datang", en: "Upcoming appointments" },
      },
      {
        src: "/proyek/layar/healitfy-pesan.webp",
        width: 780,
        height: 1698,
        ket: { id: "Pesan dengan dokter", en: "Messages with a doctor" },
      },
      {
        src: "/proyek/layar/healitfy-laporan.webp",
        width: 780,
        height: 1698,
        ket: { id: "Laporan medis", en: "Medical reports" },
      },
    ],
    susunan: "uiux",
    kasus: {
      masalah: {
        id: "Untuk satu kali konsultasi, pasien harus mencari dokter, mencocokkan jadwal, membayar, dan menyimpan hasil pemeriksaan. Kalau semua itu dilakukan di tempat yang berbeda, prosesnya jadi merepotkan.",
        en: "For a single consultation, patients have to find a doctor, match schedules, pay, and keep their medical reports. When each step happens in a different place, the process becomes a hassle.",
      },
      bagianSaya: {
        id: "Healitfy adalah proyek mandiri yang dikerjakan sendiri, bukan pesanan klien. Pekerjaannya mencakup alur, tampilan, dan prototipe di Figma.",
        en: "Healitfy is a solo personal project, not client work. The work covers the flow, the screens, and the prototype in Figma.",
      },
      proses: {
        id: `Empathize: prosesnya dilihat dari sisi pasien, dari mencari dokter sampai menyimpan hasil pemeriksaan.
Define: pasien butuh satu tempat untuk semua langkah itu, dengan biaya dan jadwal yang jelas sebelum membayar.
Ideate: idenya berfokus pada jadwal, pembayaran, dan pembatalan yang mudah dipahami.
Prototype: alurnya dirancang di Figma, termasuk jadwal kosong dan pembayaran yang sedang diproses.`,
        en: `Empathize: the process was viewed from the patient's side, from finding a doctor to keeping the medical reports.
Define: patients need one place for all of those steps, with a clear cost and schedule before they pay.
Ideate: ideas focused on making schedules, payment, and canceling easy to understand.
Prototype: the flow was designed in Figma, including an empty schedule and a payment in progress.`,
      },
      layar: {
        id: `- Perkenalan aplikasi, pendaftaran, masuk, verifikasi kode, dan atur ulang kata sandi.
- Pencarian dokter dengan filter, daftar per spesialisasi, dan profil dokter dengan jadwal kosongnya.
- Pemesanan, dari ringkasan biaya sampai pembayaran lewat QRIS, e-wallet, virtual account, atau kartu.
- Jadwal yang akan datang, selesai, dan dibatalkan, termasuk mengganti waktu.
- Pesan dan telepon dengan dokter, notifikasi, laporan medis, dan profil.`,
        en: `- App introduction, sign-up, login, code verification, and password reset.
- Doctor search with filters, a list for each specialty, and doctor profiles with their open slots.
- Booking, from the cost summary to payment by QRIS, e-wallet, virtual account, or card.
- Upcoming, completed, and canceled appointments, including rescheduling.
- Messages and calls with a doctor, notifications, medical reports, and a profile.`,
      },
      hasil: {
        id: "Hasilnya prototipe di Figma yang mencakup alur dari pendaftaran, pemesanan, dan pembayaran sampai laporan medis. Karena masih konsep, dokter, pasien, dan datanya hanya contoh.",
        en: "The result is a Figma prototype that covers the flow from sign-up, booking, and payment to medical reports. It is still a concept, so the doctors, the patient, and their data are only examples.",
      },
    },
  },
  {
    id: "polang",
    deretan: false,
    nama: "Polang",
    href: "https://www.figma.com/proto/LnolyGQDCMsbYtyGJC8C0D/UI-UX-Project-UAS?node-id=2504-7458&page-id=2006%3A2612&starting-point-node-id=2504%3A7458&scaling=scale-down&content-scaling=fixed&show-proto-sidebar=0",
    gambar: "/proyek/polang.jpg",
    logo: "/proyek/polang-logo.webp",
    kategori: ["UI/UX"],
    teknologi: ["Figma"],
    ringkasan: {
      id: "Rancangan aplikasi barang hilang dan temuan untuk mahasiswa Polimedia. Penemu memasang pertanyaan verifikasi, jadi barang bisa dikembalikan ke pemilik yang benar.",
      en: "A lost and found app design for Polimedia students. Finders set a verification question, so an item can go back to its rightful owner.",
    },
    peran: { id: "UI/UX Designer", en: "UI/UX Designer" },
    konteks: { id: "Proyek kelompok", en: "Group project" },
    cerita: {
      id: `## Masalah
Informasi barang hilang di kampus selama ini hanya tersebar di grup WhatsApp tiap angkatan. Mahasiswa yang kehilangan barang sulit menjangkau angkatan lain, dan tidak tahu perkembangan barang yang sudah dilaporkan.

## Solusi
Polang mengumpulkan laporan barang hilang dan temuan dari semua angkatan di satu aplikasi. Setiap postingan punya status yang bisa dipantau, dan penemu bisa memasang pertanyaan verifikasi supaya barang kembali ke pemilik yang benar.

## Yang dirancang
- Beranda berisi postingan barang hilang dan temuan, dengan filter, pencarian, dan komentar.
- Membuat postingan, lengkap dengan foto dan draf.
- Klaim barang lewat pesan, sampai postingan ditandai selesai.
- Pendaftaran dengan NIM, notifikasi, profil, dan pengaturan.

## Design thinking
- Empathize: mahasiswa yang kehilangan barang sulit menjangkau angkatan lain dan tidak tahu perkembangan laporannya. Penemu juga perlu yakin barangnya diambil oleh pemilik yang benar.
- Define: laporan perlu terkumpul di satu tempat, statusnya jelas, dan ada cara untuk memastikan pemiliknya.
- Ideate: pertanyaan verifikasi dari penemu, label status dengan tulisan dan warna, serta pengingat bertemu di tempat umum atau menitipkan barang ke satpam.
- Prototype: alurnya dirancang di Figma, dari membuat postingan sampai klaim selesai, termasuk saat memuat, tidak ada koneksi, dan pencarian kosong.`,
      en: `## Problem
News about lost items on campus only circulated in separate WhatsApp groups for each year group. Students who lost something had trouble reaching other year groups, and could not follow what happened to an item once it was reported.

## Solution
Polang puts lost and found reports from every year group in one app. Each post has a status that students can follow, and finders can set a verification question so the item goes back to its rightful owner.

## What was designed
- A home feed of lost and found posts, with filters, search, and comments.
- Creating a post, with photos and drafts.
- Claiming an item through messages, up to marking the post as resolved.
- Registration with a student number, notifications, a profile, and settings.

## Design thinking
- Empathize: students who lost something had trouble reaching other year groups and could not follow their report. Finders also need to be sure an item goes to its rightful owner.
- Define: reports need to be in one place, with a clear status and a way to confirm the owner.
- Ideate: a verification question from the finder, status labels with wording and colour, and a reminder to meet in a public spot or hand the item over via security.
- Prototype: the flow was designed in Figma, from creating a post to a resolved claim, including loading, no connection, and empty search results.`,
    },
    galeri: [
      {
        src: "/proyek/layar/polang-verifikasi.webp",
        width: 778,
        height: 1686,
        tempat: "keputusan",
        judul: { id: "Penemu memasang pertanyaan verifikasi", en: "Finders set a verification question" },
        ket: { id: "Barang bisa dikembalikan ke pemilik yang benar.", en: "The item can go back to its rightful owner." },
      },
      {
        src: "/proyek/layar/polang-status.webp",
        width: 778,
        height: 1686,
        tempat: "keputusan",
        judul: { id: "Status memakai tulisan dan warna", en: "Statuses use wording and colour" },
        ket: { id: "Perkembangan laporan terbaca tanpa bergantung pada warna saja.", en: "Progress can be read without relying on colour alone." },
      },
      {
        src: "/proyek/layar/polang-tempat-bertemu.webp",
        width: 778,
        height: 1686,
        tempat: "keputusan",
        judul: { id: "Ada pengingat soal tempat bertemu", en: "A reminder about where to meet" },
        ket: { id: "Serah terima dilakukan di tempat umum, atau barangnya dititipkan ke satpam.", en: "Handovers happen in a public spot, or the item is left with security." },
      },
      {
        src: "/proyek/layar/polang-pesan.webp",
        width: 778,
        height: 1686,
        ket: { id: "Pesan dan permintaan klaim", en: "Messages and claim requests" },
      },
      {
        src: "/proyek/layar/polang-notifikasi.webp",
        width: 778,
        height: 1686,
        ket: { id: "Notifikasi", en: "Notifications" },
      },
      {
        src: "/proyek/layar/polang-profil.webp",
        width: 778,
        height: 1684,
        ket: { id: "Profil dan postingan sendiri", en: "Profile and own posts" },
      },
    ],
    susunan: "uiux",
    kasus: {
      masalah: {
        id: "Informasi barang hilang di kampus selama ini hanya tersebar di grup WhatsApp tiap angkatan. Mahasiswa yang kehilangan barang sulit menjangkau angkatan lain, dan tidak tahu perkembangan barang yang sudah dilaporkan.",
        en: "News about lost items on campus only circulated in separate WhatsApp groups for each year group. Students who lost something had trouble reaching other year groups, and could not follow what happened to an item once it was reported.",
      },
      bagianSaya: {
        id: "Polang adalah proyek kelompok, dengan peran sebagai UI/UX Designer.",
        en: "Polang is a group project. The role was UI/UX Designer.",
      },
      proses: {
        id: `Empathize: mahasiswa sulit menjangkau angkatan lain, dan penemu perlu yakin barangnya diambil oleh pemilik yang benar.
Define: laporan perlu terkumpul di satu tempat, statusnya jelas, dan ada cara untuk memastikan pemiliknya.
Ideate: idenya mencakup pertanyaan verifikasi, label status, dan pengingat serah terima.
Prototype: alurnya dirancang di Figma, termasuk saat memuat, tidak ada koneksi, dan pencarian kosong.`,
        en: `Empathize: students had trouble reaching other year groups, and finders need to be sure an item goes to its rightful owner.
Define: reports need to be in one place, with a clear status and a way to confirm the owner.
Ideate: ideas included a verification question, status labels, and a handover reminder.
Prototype: the flow was designed in Figma, including loading, no connection, and empty search results.`,
      },
      layar: {
        id: `- Beranda berisi postingan barang hilang dan temuan, dengan filter, pencarian, dan komentar.
- Membuat postingan, lengkap dengan foto dan draf.
- Klaim barang lewat pesan, sampai postingan ditandai selesai.
- Pendaftaran dengan NIM, notifikasi, profil, dan pengaturan.`,
        en: `- A home feed of lost and found posts, with filters, search, and comments.
- Creating a post, with photos and drafts.
- Claiming an item through messages, up to marking the post as resolved.
- Registration with a student number, notifications, a profile, and settings.`,
      },
      hasil: {
        id: "Hasilnya prototipe di Figma, dari membuat postingan dan klaim lewat pesan sampai postingan ditandai selesai.",
        en: "The result is a Figma prototype, from creating a post and claiming an item through messages to marking the post as resolved.",
      },
    },
  },
  {
    id: "nusalore",
    deretan: false,
    nama: "NusaLore",
    href: "https://www.figma.com/proto/qxUTUhe68ChLEMFyjZlj9M/Untitled?node-id=64-2&page-id=0%3A1&starting-point-node-id=64%3A2&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=1",
    gambar: "/proyek/nusalore-kapal.jpg",
    logo: "/proyek/nusalore-logo-kapal.webp",
    kategori: ["UI/UX"],
    teknologi: ["Figma"],
    ringkasan: {
      id: "Rancangan web sejarah Indonesia. Pengunjung memilih tahun dan tanggal di linimasa, lalu membaca peristiwanya. Admin punya panel sendiri untuk mengelola isinya.",
      en: "A website design about Indonesian history. Visitors pick a year and a date on the timeline, then read about the events. Admins have their own panel to manage the content.",
    },
    peran: { id: "UI/UX Designer", en: "UI/UX Designer" },
    konteks: { id: "Tugas kuliah", en: "University project" },
    cerita: {
      id: `## Masalah
Kalau peristiwa sejarah dibaca dari artikel yang terpisah-pisah, urutan waktunya sulit diikuti. Mencari apa yang terjadi pada tahun atau tanggal tertentu juga butuh waktu.

## Solusi
NusaLore menyusun sejarah Indonesia dalam linimasa. Pengunjung memilih tahun dan tanggal, lalu langsung membaca peristiwanya. Isinya dikelola admin lewat panel sendiri.

## Yang dirancang
- Beranda dengan peristiwa hari ini dalam sejarah, artikel terpopuler, dan pilihan era.
- Linimasa per dekade, tahun, dan bulan, lengkap dengan kalender.
- Pencarian dengan filter peristiwa, tokoh, dan foto, serta halaman per kategori.
- Akun pengunjung untuk menyimpan peristiwa dan tokoh favorit.
- Panel admin, dari halaman masuk sampai dasbor.
- Tampilan untuk HP.

## Design thinking
- Empathize: saya melihatnya dari sisi pembaca, yang sulit mengikuti urutan waktu kalau peristiwanya tersebar di banyak artikel.
- Define: pembaca butuh cara menemukan peristiwa lewat waktu, dan admin butuh cara mudah untuk mengelola isinya.
- Ideate: linimasa per dekade, tahun, dan bulan, jumlah peristiwa di tiap tahun, titik di bulan yang ada isinya, dan kalender di samping daftar peristiwa.
- Prototype: tampilannya dirancang di Figma untuk pengunjung dan admin, termasuk versi HP dan pesan saat admin salah mengisi email atau kata sandi.`,
      en: `## Problem
When historical events are read across separate articles, their order in time is hard to follow. Finding out what happened in a certain year or on a certain date also takes time.

## Solution
NusaLore arranges Indonesian history on a timeline. Visitors pick a year and a date, then go straight to the events. Admins manage the content through their own panel.

## What was designed
- A home page with events from this day in history, popular articles, and a choice of eras.
- A timeline by decade, year, and month, with a calendar.
- Search with filters for events, figures, and photos, plus a page for each category.
- Visitor accounts for saving favourite events and figures.
- An admin panel, from the login page to the dashboard.
- A mobile layout.

## Design thinking
- Empathize: I looked at it from the reader's side: the order of events is hard to follow when they are spread across many articles.
- Define: readers need a way to find events by time, and admins need an easy way to manage the content.
- Ideate: a timeline by decade, year, and month, the number of events in each year, a dot on months with content, and a calendar next to the list of events.
- Prototype: the screens were designed in Figma for visitors and admins, including a mobile version and the message shown when an admin enters a wrong email or password.`,
    },
    galeri: [
      {
        src: "/proyek/layar/nusalore-linimasa.webp",
        width: 1600,
        height: 920,
        tempat: "keputusan",
        judul: { id: "Linimasa per dekade, tahun, dan bulan", en: "A timeline by decade, year, and month" },
        ket: { id: "Pembaca menemukan peristiwa lewat waktunya, bukan lewat judul artikel.", en: "Readers find events by time, not by article title." },
      },
      {
        src: "/proyek/layar/nusalore-penanda.webp",
        width: 1600,
        height: 250,
        tempat: "keputusan",
        judul: { id: "Jumlah peristiwa dan titik penanda", en: "Event counts and content dots" },
        ket: { id: "Pembaca tahu tahun dan bulan mana yang ada isinya sebelum membukanya.", en: "Readers know which years and months have content before opening them." },
      },
      {
        src: "/proyek/layar/nusalore-kalender.webp",
        width: 1320,
        height: 710,
        tempat: "keputusan",
        judul: { id: "Kalender di samping daftar peristiwa", en: "A calendar next to the list of events" },
        ket: { id: "Pembaca bisa pindah tanggal sambil tetap melihat daftarnya.", en: "Readers can change the date while keeping the list in view." },
      },
      {
        src: "/proyek/layar/nusalore-detail.webp",
        width: 1600,
        height: 920,
        ket: { id: "Halaman detail peristiwa", en: "Event detail page" },
      },
      {
        src: "/proyek/layar/nusalore-pencarian.webp",
        width: 1600,
        height: 920,
        ket: { id: "Hasil pencarian dengan filter", en: "Search results with filters" },
      },
      {
        src: "/proyek/layar/nusalore-hari-ini.webp",
        width: 1440,
        height: 828,
        ket: { id: "Hari ini dalam sejarah", en: "This day in history" },
      },
      {
        src: "/proyek/layar/nusalore-dasbor.webp",
        width: 1600,
        height: 920,
        ket: { id: "Dasbor admin", en: "Admin dashboard" },
      },
      {
        src: "/proyek/layar/nusalore-tokoh.webp",
        width: 1600,
        height: 920,
        ket: { id: "Daftar tokoh", en: "List of figures" },
      },
      {
        src: "/proyek/layar/nusalore-arsip-foto.webp",
        width: 1600,
        height: 920,
        ket: { id: "Arsip foto", en: "Photo archive" },
      },
      {
        src: "/proyek/layar/nusalore-profil.webp",
        width: 1600,
        height: 920,
        ket: { id: "Profil dan peristiwa yang disimpan", en: "Profile and saved events" },
      },
      {
        src: "/proyek/layar/nusalore-kelola.webp",
        width: 1600,
        height: 893,
        ket: { id: "Admin mengelola peristiwa", en: "Admins manage the events" },
      },
      {
        src: "/proyek/layar/nusalore-hp-beranda.webp",
        width: 780,
        height: 1656,
        ket: { id: "Beranda di HP", en: "Home on mobile" },
      },
      {
        src: "/proyek/layar/nusalore-hp-linimasa.webp",
        width: 780,
        height: 1656,
        ket: { id: "Linimasa di HP", en: "Timeline on mobile" },
      },
    ],
    susunan: "uiux",
    kasus: {
      masalah: {
        id: "Kalau peristiwa sejarah dibaca dari artikel yang terpisah-pisah, urutan waktunya sulit diikuti. Mencari apa yang terjadi pada tahun atau tanggal tertentu juga butuh waktu.",
        en: "When historical events are read across separate articles, their order in time is hard to follow. Finding out what happened in a certain year or on a certain date also takes time.",
      },
      bagianSaya: {
        id: "NusaLore adalah tugas kuliah, dengan peran sebagai UI/UX Designer untuk tampilan pengunjung dan panel admin.",
        en: "NusaLore is a university project. The role was UI/UX Designer, for the visitor pages and the admin panel.",
      },
      proses: {
        id: `Empathize: masalahnya dilihat dari sisi pembaca, yang sulit mengikuti urutan waktu di banyak artikel.
Define: pembaca butuh cara menemukan peristiwa lewat waktu, dan admin butuh cara mudah untuk mengelola isinya.
Ideate: idenya berpusat di linimasa, dengan penanda isi dan kalender.
Prototype: tampilannya dirancang di Figma untuk pengunjung dan admin, termasuk versi HP dan pesan saat admin salah masuk.`,
        en: `Empathize: the problem was viewed from the reader's side, where the order of events is hard to follow across many articles.
Define: readers need a way to find events by time, and admins need an easy way to manage the content.
Ideate: ideas centred on the timeline, with content markers and a calendar.
Prototype: the screens were designed in Figma for visitors and admins, including a mobile version and login error messages.`,
      },
      layar: {
        id: `- Beranda dengan peristiwa hari ini dalam sejarah, artikel terpopuler, dan pilihan era.
- Linimasa per dekade, tahun, dan bulan, lengkap dengan kalender.
- Pencarian dengan filter peristiwa, tokoh, dan foto, serta halaman per kategori.
- Akun pengunjung untuk menyimpan peristiwa dan tokoh favorit.
- Panel admin, dari halaman masuk sampai dasbor.
- Tampilan untuk HP.`,
        en: `- A home page with events from this day in history, popular articles, and a choice of eras.
- A timeline by decade, year, and month, with a calendar.
- Search with filters for events, figures, and photos, plus a page for each category.
- Visitor accounts for saving favourite events and figures.
- An admin panel, from the login page to the dashboard.
- A mobile layout.`,
      },
      hasil: {
        id: "Hasilnya prototipe di Figma untuk dua sisi: pengunjung yang membaca lewat linimasa, dan admin yang mengelola isinya.",
        en: "The result is a Figma prototype for both sides: visitors who read through the timeline, and admins who manage the content.",
      },
    },
  },
  {
    id: "stride",
    deretan: false,
    nama: "Stride",
    href: "https://www.figma.com/proto/V584C1sgw4tcXIUxuLoLSC/Sports?node-id=2008-1221&page-id=2008%3A110&starting-point-node-id=2008%3A1221&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=0",
    gambar: "/proyek/stride.jpg",
    logo: "/proyek/stride-logo.webp",
    kategori: ["UI/UX"],
    teknologi: ["Figma"],
    ringkasan: {
      id: "Rancangan toko online alat olahraga. Pembeli mencari produk, memilih ukuran dan tarikan senar raket, lalu membayar dan melacak pesanannya.",
      en: "An online sports store design. Shoppers find a product, choose the size and string tension of a racket, then pay and track their order.",
    },
    peran: { id: "UI/UX Designer", en: "UI/UX Designer" },
    konteks: { id: "Proyek mandiri, konsep", en: "Personal concept project" },
    cerita: {
      id: `## Masalah
Membeli alat olahraga secara online sering bikin ragu. Raket, misalnya, punya ukuran gagang dan tarikan senar yang harus cocok, padahal pembeli tidak bisa mencobanya dulu.

## Solusi
Stride menaruh pilihan ukuran, spesifikasi, dan stok di satu halaman produk, dengan keterangan singkat untuk membantu memilih. Kalau ukurannya tetap tidak pas, ada informasi tukar ukuran gratis.

## Yang dirancang
- Beranda dengan produk baru, kategori, dan layanan toko.
- Daftar produk dengan filter kategori, ukuran sepatu, dan harga.
- Pencarian, termasuk saat mengetik, hasilnya, dan saat produk tidak ditemukan.
- Halaman produk, keranjang, dan checkout, termasuk menambah alamat.
- Akun dengan riwayat pesanan, halaman bantuan, dan halaman tentang toko.
- Fondasi desain berisi logo, warna, tipografi, dan komponen yang dipakai berulang.

## Design thinking
- Empathize: saya melihatnya dari sisi pembeli, terutama pemula, yang ragu memilih raket karena tidak bisa mencobanya dulu.
- Define: pembeli butuh keterangan yang cukup untuk memilih ukuran, dan total biaya yang jelas sebelum membayar.
- Ideate: catatan di samping pilihan ukuran gagang dan tarikan senar, ongkir di tiap pilihan pengiriman, total di tombol bayar, dan saran ejaan saat pencarian kosong.
- Prototype: alurnya dirancang di Figma, dari beranda sampai checkout dan akun, dengan warna, tipografi, dan komponen yang ditetapkan di satu tempat.`,
      en: `## Problem
Buying sports gear online often comes with doubt. A racket, for example, needs the right grip size and string tension, yet shoppers cannot try it first.

## Solution
Stride puts size options, specifications, and stock on one product page, with short notes that help people choose. If the size still does not fit, there is information about free size exchanges.

## What was designed
- A home page with new arrivals, categories, and store services.
- A product list with filters for category, shoe size, and price.
- Search, including typing, results, and when nothing is found.
- Product, cart, and checkout pages, including adding an address.
- An account with order history, a help page, and an about page.
- Design foundations with the logo, colours, typography, and reusable components.

## Design thinking
- Empathize: I looked at it from the shopper's side, especially beginners, who hesitate over a racket because they cannot try it first.
- Define: shoppers need enough information to choose a size, and a clear total before they pay.
- Ideate: notes next to grip size and string tension options, the cost of each delivery option, the total on the pay button, and a spelling suggestion when a search finds nothing.
- Prototype: the flow was designed in Figma, from the home page to checkout and the account, with colours, typography, and components defined in one place.`,
    },
    galeri: [
      {
        src: "/proyek/layar/stride-ukuran.webp",
        width: 1600,
        height: 920,
        tempat: "keputusan",
        judul: { id: "Catatan di samping pilihan ukuran", en: "Notes next to the size options" },
        ket: { id: "Pembeli terbantu memilih ukuran gagang dan tarikan senar tanpa mencobanya dulu.", en: "Shoppers get help choosing a grip size and string tension without trying the racket." },
      },
      {
        src: "/proyek/layar/stride-ongkir.webp",
        width: 1600,
        height: 701,
        tempat: "keputusan",
        judul: { id: "Ongkir di tiap pilihan pengiriman", en: "The cost of each delivery option" },
        ket: { id: "Pembeli bisa membandingkan biayanya langsung.", en: "Shoppers can compare the costs right there." },
      },
      {
        src: "/proyek/layar/stride-total.webp",
        width: 972,
        height: 722,
        tempat: "keputusan",
        judul: { id: "Total di tombol bayar", en: "The total on the pay button" },
        ket: { id: "Pembeli tahu jumlah yang harus dibayar sebelum menekan tombolnya.", en: "Shoppers know the amount before they press it." },
      },
      {
        src: "/proyek/layar/stride-produk.webp",
        width: 1600,
        height: 920,
        ket: { id: "Daftar produk dengan filter", en: "Product list with filters" },
      },
      {
        src: "/proyek/layar/stride-keranjang.webp",
        width: 1600,
        height: 920,
        ket: { id: "Keranjang", en: "Cart" },
      },
      {
        src: "/proyek/layar/stride-checkout.webp",
        width: 1600,
        height: 920,
        ket: { id: "Checkout", en: "Checkout" },
      },
      {
        src: "/proyek/layar/stride-alamat.webp",
        width: 1440,
        height: 828,
        ket: { id: "Menambah alamat", en: "Adding an address" },
      },
      {
        src: "/proyek/layar/stride-saran.webp",
        width: 1600,
        height: 462,
        tempat: "keputusan",
        judul: { id: "Hasil langsung muncul saat mengetik", en: "Results appear while typing" },
        ket: { id: "Pembeli bisa langsung memilih kata kunci, kategori, atau produk tanpa mengetik sampai selesai.", en: "Shoppers can pick a keyword, a category, or a product without typing the whole word." },
      },
    ],
    susunan: "uiux",
    kasus: {
      masalah: {
        id: "Membeli alat olahraga secara online sering bikin ragu. Raket, misalnya, punya ukuran gagang dan tarikan senar yang harus cocok, padahal pembeli tidak bisa mencobanya dulu.",
        en: "Buying sports gear online often comes with doubt. A racket, for example, needs the right grip size and string tension, yet shoppers cannot try it first.",
      },
      bagianSaya: {
        id: "Stride adalah proyek mandiri yang dikerjakan sendiri dari awal sampai akhir, bukan pesanan klien. Pekerjaannya mencakup alur belanja, tampilan, prototipe, dan fondasi desainnya: logo, warna, tipografi, dan komponen.",
        en: "Stride is a solo personal project from start to finish, not client work. The work covers the shopping flow, the screens, the prototype, and the design foundations: logo, colours, typography, and components.",
      },
      proses: {
        id: `Empathize: masalahnya dilihat dari sisi pembeli, terutama pemula, yang ragu memilih raket.
Define: pembeli butuh keterangan yang cukup untuk memilih ukuran, dan total biaya yang jelas sebelum membayar.
Ideate: idenya berupa keterangan singkat di tempat pembeli harus memilih atau membayar.
Prototype: alurnya dirancang di Figma, dengan warna, tipografi, dan komponen yang ditetapkan di satu tempat.`,
        en: `Empathize: the problem was viewed from the shopper's side, especially beginners, who hesitate over a racket.
Define: shoppers need enough information to choose a size, and a clear total before they pay.
Ideate: ideas were short notes placed where shoppers have to choose or pay.
Prototype: the flow was designed in Figma, with colours, typography, and components defined in one place.`,
      },
      layar: {
        id: `- Beranda dengan produk baru, kategori, dan layanan toko.
- Daftar produk dengan filter kategori, ukuran sepatu, dan harga.
- Pencarian, termasuk saat mengetik, hasilnya, dan saat produk tidak ditemukan.
- Halaman produk, keranjang, dan checkout, termasuk menambah alamat.
- Akun dengan riwayat pesanan, halaman bantuan, dan halaman tentang toko.
- Fondasi desain berisi logo, warna, tipografi, dan komponen yang dipakai berulang.`,
        en: `- A home page with new arrivals, categories, and store services.
- A product list with filters for category, shoe size, and price.
- Search, including typing, results, and when nothing is found.
- Product, cart, and checkout pages, including adding an address.
- An account with order history, a help page, and an about page.
- Design foundations with the logo, colours, typography, and reusable components.`,
      },
      hasil: {
        id: "Hasilnya prototipe di Figma dari beranda sampai checkout dan akun. Kalau ukurannya tetap tidak pas, ada informasi tukar ukuran gratis. Karena masih konsep, toko dan datanya hanya contoh.",
        en: "The result is a Figma prototype from the home page to checkout and the account. If the size still does not fit, there is information about free size exchanges. It is still a concept, so the store and its data are only examples.",
      },
    },
  },
]
