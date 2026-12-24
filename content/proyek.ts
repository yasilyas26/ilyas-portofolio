import type { Locale } from "@/content/site"

/** Pilihan kategori, sama di kedua bahasa. Urutannya dipakai di tombol filter. */
export const KATEGORI = ["UI/UX", "Fullstack", "Design"] as const
export type Kategori = (typeof KATEGORI)[number]

export type Proyek = {
  id: string
  nama: string
  href: string
  gambar: string
  /** Boleh kosong. */
  logo: string
  kategori: Kategori[]
  teknologi: string[]
  ringkasan: Record<Locale, string>
  // Untuk halaman detail. Boleh kosong.
  peran: Record<Locale, string>
  konteks: Record<Locale, string>
  /** "## " di awal baris jadi subjudul, "- " jadi daftar. */
  cerita: Record<Locale, string>
}

// Proyek awal. Setelah ada perubahan dari /26, yang dipakai adalah data tersimpan.
export const proyekBawaan: Proyek[] = [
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
Di restoran, pengunjung sering harus menunggu pelayan hanya untuk memesan dan membayar. MieGacoy memindahkan proses itu ke HP pengunjung, tanpa harus membuat akun.

## Bagian saya
Proyek ini dikerjakan berdua. Teman saya merancang UI/UX, dan saya membangun webnya.

## Yang dibangun
- Pengunjung: scan QR meja, pilih menu beserta level pedas dan topping, bayar, lalu pantau status pesanan.
- Karyawan: papan pesanan yang diperbarui otomatis, dari belum dibuat sampai selesai, termasuk pencatatan refund.
- Admin: kelola menu, kategori, opsi, meja dan kode QR-nya, serta transaksi.

## Keputusan teknis
- Pesanan hanya dianggap lunas setelah ada notifikasi dari server Midtrans yang tanda tangannya cocok. Halaman pengunjung tidak bisa mengubah status itu.
- Total harga selalu dihitung ulang di server, jadi harga yang diubah dari browser tidak berpengaruh.
- Halaman pesanan hanya bisa dibuka oleh pemesannya. Menyalin alamatnya ke browser lain tidak cukup.`,
      en: `## Problem
Restaurant guests often have to wait for a server just to order and pay. MieGacoy moves that process to the guest's phone, with no account needed.

## My part
This was a two-person project. My teammate designed the UI/UX, and I built the web app.

## What was built
- Guests: scan the table's QR code, pick a menu with spice levels and toppings, pay, then follow the order status.
- Staff: an order board that refreshes automatically, from not started to done, with refund records.
- Admins: manage menus, categories, options, tables and their QR codes, and transactions.

## Technical decisions
- An order only counts as paid after a notification from Midtrans' server with a matching signature. The guest's page cannot change that status.
- Totals are always recalculated on the server, so prices edited in the browser have no effect.
- An order page only opens for the person who placed the order. Copying its address to another browser is not enough.`,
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

## Bagian saya
Saya mengerjakan proyek ini sendiri, dari rancangan sampai online.

## Yang dibangun
- Pemilik mendaftarkan usaha, mengundang karyawan lewat tautan, lalu membuka periode penilaian.
- Pemilik dan karyawan mengisi kuesioner masing-masing.
- Hasilnya berupa skor 0 sampai 100 di enam faktor, kategori kesehatan, dan gap persepsi antara pemilik dan karyawan.

## Keputusan teknis
- Pemilik tidak bisa melihat jawaban per karyawan. Rata-rata karyawan baru tampil kalau minimal tiga orang sudah mengisi.
- Karyawan membuat kata sandinya sendiri lewat tautan undangan, jadi pemilik tidak bisa masuk sebagai karyawan.
- Saat periode ditutup, hasilnya disimpan permanen, supaya riwayat antarperiode bisa dibandingkan.`,
      en: `## Problem
Small business owners rarely have a structured way to evaluate how their business is doing internally. Their view also often differs from what employees experience, and that gap is rarely visible.

## My part
I did this project on my own, from design to deployment.

## What was built
- Owners register their business, invite employees with a link, then open an assessment period.
- Owners and employees each fill in their own questionnaire.
- The result is a 0 to 100 score across six factors, a health category, and the perception gap between owner and employees.

## Technical decisions
- Owners cannot see individual employee answers. Employee averages only appear once at least three people have responded.
- Employees set their own password through the invitation link, so owners cannot sign in as an employee.
- When a period closes, its results are stored permanently, so periods can be compared over time.`,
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

## Yang dirancang
- Perkenalan aplikasi, pendaftaran, masuk, verifikasi kode, dan atur ulang kata sandi.
- Pencarian dokter dengan filter, daftar per spesialisasi, dan profil dokter dengan jadwal kosongnya.
- Pemesanan, dari ringkasan biaya sampai pembayaran lewat QRIS, e-wallet, virtual account, atau kartu.
- Jadwal yang akan datang, selesai, dan dibatalkan, termasuk mengganti waktu.
- Pesan dan telepon dengan dokter, notifikasi, laporan medis, dan profil.

## Keputusan desain
- Tombol pesan menyebut hari dan jam yang dipilih, jadi pasien bisa memeriksanya sebelum lanjut. Jam yang sudah terisi dicoret.
- Rincian biaya dan aturan pembatalan tampil sebelum halaman pembayaran.
- Metode pembayaran dikelompokkan dan baru dibuka saat dipilih. Tombol bayar belum aktif sebelum ada metode yang dipilih.
- Membatalkan janji harus dikonfirmasi dulu. Setelah jadwal diganti, muncul pesan berisi waktu yang baru.
- Keadaan lain ikut dirancang, seperti jadwal kosong, kode yang belum diisi, dan pembayaran yang sedang diproses.`,
      en: `## About this project
Healitfy is a concept I made on my own, not client work. The doctors, the patient, and their data are only examples.

## What was designed
- App introduction, sign-up, login, code verification, and password reset.
- Doctor search with filters, a list for each specialty, and doctor profiles with their open slots.
- Booking, from the cost summary to payment by QRIS, e-wallet, virtual account, or card.
- Upcoming, completed, and canceled appointments, including rescheduling.
- Messages and calls with a doctor, notifications, medical reports, and a profile.

## Design decisions
- The booking button names the chosen day and time, so patients can check it before moving on. Slots that are taken are crossed out.
- The cost breakdown and cancellation rule appear before the payment screen.
- Payment methods are grouped and only expand when selected. The pay button stays inactive until a method is chosen.
- Canceling an appointment needs confirmation. After rescheduling, a message shows the new time.
- Other states were designed too, such as an empty schedule, an unfilled code, and a payment being processed.`,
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

## Yang dirancang
- Beranda berisi postingan barang hilang dan temuan, dengan filter, pencarian, dan komentar.
- Membuat postingan, lengkap dengan foto dan draf.
- Klaim barang lewat pesan, sampai postingan ditandai selesai.
- Pendaftaran dengan NIM, notifikasi, profil, dan pengaturan.

## Keputusan desain
- Penemu menulis pertanyaan yang hanya dilihat oleh orang yang mengklaim. Jawabannya membantu penemu memastikan pemilik barang sebelum menerima klaim.
- Di halaman klaim ada pengingat untuk bertemu di tempat umum di kampus atau menitipkan barang ke satpam.
- Label hilang, ditemukan, dan selesai dibedakan dengan tulisan dan warna, supaya statusnya cepat terbaca.
- Keadaan lain ikut dirancang, seperti memuat, tidak ada koneksi, hasil pencarian kosong, dan isian yang salah.`,
      en: `## Problem
News about lost items on campus only circulated in separate WhatsApp groups for each year group. Students who lost something had trouble reaching other year groups, and could not follow what happened to an item once it was reported.

## What was designed
- A home feed of lost and found posts, with filters, search, and comments.
- Creating a post, with photos and drafts.
- Claiming an item through messages, up to marking the post as resolved.
- Registration with a student number, notifications, a profile, and settings.

## Design decisions
- Finders write a question that only people claiming the item can see. The answer helps them check who the owner is before accepting a claim.
- The claim screen reminds both people to meet in a public spot on campus or hand the item over via security.
- Lost, found, and resolved labels differ in both wording and colour, so the status is quick to read.
- Other states were designed too, such as loading, no connection, empty search results, and invalid input.`,
    },
  },
  {
    id: "nusalore",
    nama: "NusaLore",
    href: "https://www.figma.com/proto/qxUTUhe68ChLEMFyjZlj9M/Untitled?node-id=64-2&page-id=0%3A1&starting-point-node-id=64%3A2&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=1",
    gambar: "/proyek/nusalore.jpg",
    logo: "/proyek/nusalore-logo.webp",
    kategori: ["UI/UX"],
    teknologi: ["Figma"],
    ringkasan: {
      id: "Rancangan web sejarah Indonesia. Pengunjung memilih tahun dan tanggal di linimasa, lalu membaca peristiwanya. Admin punya panel sendiri untuk mengelola isinya.",
      en: "A website design about Indonesian history. Visitors pick a year and a date on the timeline, then read about the events. Admins have their own panel to manage the content.",
    },
    peran: { id: "UI/UX Designer", en: "UI/UX Designer" },
    konteks: { id: "Tugas kuliah", en: "University project" },
    cerita: {
      id: `## Yang dirancang
- Beranda dengan peristiwa hari ini dalam sejarah, artikel terpopuler, dan pilihan era.
- Linimasa per dekade, tahun, dan bulan, lengkap dengan kalender.
- Pencarian dengan filter peristiwa, tokoh, dan foto, serta halaman per kategori.
- Akun pengunjung untuk menyimpan peristiwa dan tokoh favorit.
- Panel admin, dari halaman masuk sampai dasbor.
- Tampilan untuk HP.

## Keputusan desain
- Tahun menampilkan jumlah peristiwanya, dan bulan yang ada isinya diberi titik. Pengunjung tahu mana yang bisa dibuka sebelum mengeklik.
- Tanggal yang punya peristiwa ditandai di kalender, di samping daftar peristiwa bulan itu.
- Kalau email atau kata sandi admin salah, kolomnya berbingkai merah dan pesannya menjelaskan apa yang harus diperiksa.`,
      en: `## What was designed
- A home page with events from this day in history, popular articles, and a choice of eras.
- A timeline by decade, year, and month, with a calendar.
- Search with filters for events, figures, and photos, plus a page for each category.
- Visitor accounts for saving favourite events and figures.
- An admin panel, from the login page to the dashboard.
- A mobile layout.

## Design decisions
- Each year shows how many events it has, and months with content are marked with a dot. Visitors know what they can open before clicking.
- Dates with events are marked on the calendar, next to the list of events for that month.
- If an admin's email or password is wrong, the fields get a red border and the message says what to check.`,
    },
  },
]
