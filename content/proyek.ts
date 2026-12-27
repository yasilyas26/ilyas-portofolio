import type { Locale } from "@/content/site"

/** Pilihan kategori, sama di kedua bahasa. Urutannya dipakai di tombol filter. */
export const KATEGORI = ["UI/UX", "Fullstack", "Design"] as const
export type Kategori = (typeof KATEGORI)[number]

/** Status pengerjaan. Tulisannya ada di content/site.ts. */
export const STATUS = ["selesai", "berjalan", "konsep"] as const
export type Status = (typeof STATUS)[number]

/** Panjang daftar teknologi satu proyek, dalam huruf. */
export const MAKS_TEKNOLOGI = 500

export const MAKS_GALERI = 12
export const MAKS_KET_GALERI = 300

export type GambarGaleri = { src: string; width: number; height: number; ket: Record<Locale, string> }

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
  galeri: GambarGaleri[]
}

// Proyek awal. Setelah ada perubahan dari /26, yang dipakai adalah data tersimpan.
export const proyekBawaan: Omit<Proyek, "galeri">[] = [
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

## Bagian saya
Proyek ini dikerjakan berdua. Teman saya merancang UI/UX, dan saya membangun webnya.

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

## My part
This was a two-person project. My teammate designed the UI/UX, and I built the web app.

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

## Bagian saya
Saya mengerjakan proyek ini sendiri, dari rancangan sampai online.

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

## My part
I did this project on my own, from design to deployment.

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
    id: "healitfy",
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
  },
  {
    id: "polang",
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
  },
  {
    id: "stride",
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
    konteks: { id: "", en: "" },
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
  },
]
