# PRD — Website Ilyas's Projects (Arsip 11 Tugas)

| Item | Isi |
|---|---|
| Versi dokumen | 0.1 (draft) |
| Tanggal | 10 Desember 2026 |
| Status | Draft, menunggu data 11 tugas |
| Pemilik | Pemilik repositori (mahasiswa) |
| Dokumen terkait | [DESIGN.md](./DESIGN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [CONTENT.md](./CONTENT.md), [../SECURITY.md](../SECURITY.md) |

---

## 1. Latar Belakang

Mata kuliah ini meminta satu website yang berisi seluruh tugas yang sudah dikerjakan sepanjang semester (11 tugas). Daripada sekadar daftar tautan, website ini dibuat sebagai **situs proyek pribadi**: menampilkan profil, keahlian, dan setiap tugas sebagai "proyek" dengan penjelasan, tangkapan layar, dan tautan ke hasilnya.

## 2. Tujuan

1. Mengumpulkan **11 tugas** dalam satu tempat yang mudah dinilai dosen.
2. Menampilkan setiap tugas dengan konteks: tujuan, cara pengerjaan, teknologi, hasil, dan apa yang dipelajari.
3. Menjadi situs yang layak dipakai setelah mata kuliah selesai (lamaran magang, CV).
4. Tampil modern dan interaktif dengan komponen dari **Magic UI**, **Aceternity UI**, dan **21st.dev**, tanpa mengorbankan kecepatan dan aksesibilitas.

## 3. Bukan Tujuan (Out of Scope)

- Tidak ada login, akun pengguna, atau dashboard admin.
- Tidak ada database atau CMS; konten disimpan sebagai file di repositori.
- Tidak ada blog atau komentar.
- Tidak ada multi-bahasa di versi 1 (Bahasa Indonesia saja).

## 4. Pengguna

| Persona | Kebutuhan | Yang dicari di website |
|---|---|---|
| **Dosen / asisten penilai** | Menilai 11 tugas dengan cepat | Daftar tugas yang lengkap, urut, tiap tugas bisa dibuka dan ada link ke hasil/kode |
| **Rekrutmen / HR** | Melihat kemampuan dalam 1–2 menit | Ringkasan profil, skill, proyek terbaik, kontak |
| **Teman sekelas / publik** | Referensi dan inspirasi | Tampilan proyek, teknologi yang dipakai |

## 5. Fitur & Kebutuhan Fungsional

Prioritas: **P0** = wajib ada saat dikumpulkan, **P1** = sebaiknya ada, **P2** = bonus.

### 5.1 Halaman & Navigasi

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-01 | Navbar melayang (floating) dengan tautan ke Beranda, Tentang, Tugas, Kontak; tetap terlihat saat scroll | P0 |
| F-02 | Navigasi bisa dipakai dengan keyboard dan responsif di HP (menu mobile) | P0 |
| F-03 | Toggle tema gelap/terang, mengikuti preferensi sistem secara default | P1 |
| F-04 | Halaman 404 kustom | P1 |
| F-05 | Command palette (Ctrl+K) untuk lompat ke tugas tertentu | P2 |

### 5.2 Beranda (`/`)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-10 | **Hero**: nama, peran (mis. "Mahasiswa Informatika"), tagline dengan animasi teks, tombol CTA "Lihat Tugas" dan "Kontak" | P0 |
| F-11 | **Tentang singkat**: foto, paragraf singkat, info kampus/semester | P0 |
| F-12 | **Skill / tech stack**: ikon teknologi dalam marquee atau icon cloud | P1 |
| F-13 | **Sorotan tugas**: 3–6 tugas terbaik dalam bento grid | P0 |
| F-14 | **Statistik**: jumlah tugas, teknologi, dll. dengan animasi angka | P2 |
| F-15 | **Kontak**: email, GitHub, LinkedIn, Instagram (tautan saja, tanpa form di v1) | P0 |

### 5.3 Daftar Tugas (`/tugas`)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-20 | Menampilkan **11 kartu tugas** berurutan (Tugas 1–11) dengan judul, ringkasan, thumbnail, tanggal, tag teknologi | P0 |
| F-21 | Tampilan alternatif **timeline** berdasarkan urutan pengumpulan | P1 |
| F-22 | Filter berdasarkan tag/teknologi dan pencarian judul (sisi klien) | P2 |

### 5.4 Detail Tugas (`/tugas/[slug]`)

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-30 | Satu halaman per tugas, dibuat statis saat build (`generateStaticParams`) | P0 |
| F-31 | Isi: judul, nomor tugas, tanggal, deskripsi soal, langkah pengerjaan, teknologi, hasil, pembelajaran | P0 |
| F-32 | Galeri tangkapan layar dengan lightbox | P1 |
| F-33 | Tombol ke **demo langsung**, **repositori kode**, dan/atau **file laporan (PDF)** jika ada | P0 |
| F-34 | Navigasi "Tugas sebelumnya / berikutnya" | P1 |
| F-35 | Embed demo (iframe) untuk tugas berbasis web, hanya dari domain yang di-whitelist | P2 |

### 5.5 Tentang (`/tentang`) — P1

Profil lengkap, pendidikan, pengalaman/organisasi, skill per kategori, tautan CV (PDF).

## 6. Kebutuhan Non-Fungsional

| Kategori | Target |
|---|---|
| **Performa** | Lighthouse Performance ≥ 90 (mobile) di halaman utama; LCP < 2,5 dtk; CLS < 0,1 |
| **Aksesibilitas** | Lighthouse Accessibility ≥ 95; kontras WCAG AA; semua animasi menghormati `prefers-reduced-motion` |
| **SEO** | Metadata per halaman, Open Graph image, `sitemap.xml`, `robots.txt` |
| **Responsif** | Nyaman dari lebar 360 px sampai 1920 px |
| **Browser** | 2 versi terakhir Chrome, Edge, Firefox, Safari |
| **Keamanan** | Header keamanan dan CSP aktif; tidak ada secret di repo. Lihat [SECURITY.md](../SECURITY.md) |
| **Maintainability** | TypeScript strict, ESLint tanpa error, konten terpisah dari komponen |

## 7. Teknologi

| Bagian | Pilihan |
|---|---|
| Framework | Next.js 16 (App Router, Cache Components) |
| Bahasa | TypeScript (strict) + React 19 |
| Styling | Tailwind CSS v4 |
| Komponen UI | Magic UI, Aceternity UI, 21st.dev (dipasang via shadcn CLI, kode masuk ke repo) |
| Animasi | `motion` (Framer Motion) |
| Ikon | `lucide-react` |
| Tema | `next-themes` |
| Hosting | Vercel (Hobby), deploy otomatis dari GitHub |

Detail struktur folder dan model data ada di [ARCHITECTURE.md](./ARCHITECTURE.md).

## 8. Konten yang Dibutuhkan dari Pemilik

- [ ] Data 11 tugas (judul, tanggal, deskripsi, teknologi, link) — template di [CONTENT.md](./CONTENT.md)
- [ ] Minimal 1 tangkapan layar per tugas (PNG/WebP, rasio 16:10, ≥ 1280 px lebar)
- [ ] Foto profil
- [ ] Bio singkat (2–3 kalimat) dan bio panjang
- [ ] Daftar skill
- [ ] Tautan sosial media + email publik
- [ ] CV (PDF, opsional)

## 9. Milestone

| Fase | Isi | Hasil |
|---|---|---|
| **M0 — Dokumentasi** | PRD, DESIGN, ARCHITECTURE, SECURITY, CONTENT | Dokumen ini |
| **M1 — Fondasi** | Setup shadcn CLI, `lib/utils`, tema, font, layout, navbar, footer, header keamanan | Kerangka halaman jalan di lokal |
| **M2 — Konten** | Model data tugas, isi 11 tugas, halaman `/tugas` dan `/tugas/[slug]` | Semua tugas bisa dibuka |
| **M3 — Beranda** | Hero, tentang, skill, sorotan tugas, kontak | Beranda lengkap |
| **M4 — Polish** | Animasi, dark mode, reduced motion, SEO, OG image, 404 | Siap dinilai |
| **M5 — Rilis** | Deploy Vercel, cek Lighthouse, perbaikan akhir | URL produksi |

## 10. Kriteria Selesai (Definition of Done)

- Ke-11 tugas tampil di `/tugas` dan masing-masing punya halaman detail yang bisa dibuka.
- Semua tautan (demo, repo, PDF) berfungsi.
- `npm run build` dan `npm run lint` lolos tanpa error.
- Target Lighthouse di bagian 6 tercapai di URL produksi.
- Website bisa diakses lewat URL Vercel publik.

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Terlalu banyak animasi bikin lambat / pusing | Performa & aksesibilitas turun | Batasi 1 efek "berat" per section, lazy-load efek 3D/canvas, dukung reduced motion |
| Komponen dari 3 library tampil tidak konsisten | Desain berantakan | Semua komponen disesuaikan ke token warna dan font di DESIGN.md |
| Komponen pihak ketiga belum cocok dengan Next 16 / React 19 / Tailwind v4 | Build error | Coba satu per satu, review kode setelah install, ganti komponen jika bermasalah |
| Data tugas belum lengkap | Halaman kosong | Mulai dengan placeholder, isi bertahap |

## 12. Pertanyaan Terbuka

1. Apa saja judul dan isi 11 tugas, dan dalam bentuk apa hasilnya (web, kode, PDF, desain)?
2. Apakah dosen meminta format URL atau struktur halaman tertentu?
3. Apakah butuh form kontak yang benar-benar mengirim email (butuh layanan seperti Resend), atau cukup tautan `mailto:`?
4. Mau pakai domain sendiri atau cukup `*.vercel.app`?
