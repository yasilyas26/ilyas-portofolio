# ROADMAP — Rencana Pengerjaan

Rincian langkah dari milestone di [PRD.md](./PRD.md#9-milestone). Centang `[x]` setiap kali satu langkah selesai.

## M0 — Dokumentasi ✅

- [x] PRD.md
- [x] DESIGN.md
- [x] ARCHITECTURE.md
- [x] CONTENT.md
- [x] SECURITY.md
- [x] ROADMAP.md
- [ ] Data 11 tugas diisi di CONTENT.md
- [ ] Jawaban pertanyaan terbuka di PRD (format dari dosen, form kontak, domain)

## M1 — Fondasi

- [x] `components.json` untuk shadcn CLI, buat `lib/utils.ts` (`cn()`)
- [x] Pasang `motion`, `lucide-react`, `next-themes`, `clsx`, `tailwind-merge`
- [x] Token warna dan tema gelap/terang di `app/globals.css`
- [x] Root layout: font Geist, ThemeProvider, link "skip to content"
- [x] Navbar melayang (buatan sendiri, muat di HP)
- [x] Footer
- [x] Toggle tema
- [x] Header keamanan dan CSP di `next.config.ts`
- [x] Halaman 404

**Selesai kalau:** navbar, footer, dan tema jalan di lokal; `npm run build` lolos; header muncul di DevTools.

## M2 — Konten Tugas

- [x] Tipe `Tugas` di `types/tugas.ts`
- [x] `content/tugas.ts` berisi 11 tugas (placeholder dulu kalau data belum ada)
- [x] Helper `lib/tugas.ts`: `getAllTugas`, `getTugasBySlug`, `getAdjacentTugas`
- [ ] Gambar per tugas di `public/tugas/<slug>/`
- [x] `/tugas`: daftar indeks 11 tugas
- [ ] `/tugas`: tampilan timeline
- [x] `/tugas/[slug]`: halaman detail + `generateStaticParams`
- [x] Tombol Demo / Kode / PDF
- [x] Navigasi tugas sebelumnya / berikutnya

**Selesai kalau:** ke-11 tugas bisa dibuka dan semua tautannya jalan.

## M3 — Beranda & Tentang

- [x] `content/profile.ts`
- [x] Hero (Spotlight + Blur Fade)
- [ ] Section Tentang singkat (Blur Fade)
- [x] Skill (Marquee)
- [x] Sorotan tugas (Magic Card, data dari `unggulan: true`)
- [ ] Statistik (Number Ticker) — opsional
- [ ] Kontak (kartu dengan Border Beam)
- [x] Halaman `/tentang`

**Selesai kalau:** beranda lengkap dan nyaman dilihat di HP dan desktop.

## M4 — Polish

- [ ] Semua animasi menghormati `prefers-reduced-motion`
- [ ] Efek berat di-lazy-load
- [ ] Warna komponen pihak ketiga sudah diganti ke token
- [ ] Metadata per halaman, `sitemap.ts`, `robots.ts`, OG image
- [ ] Cek keyboard dan kontras
- [ ] Filter tag dan pencarian tugas — opsional
- [ ] Command palette (Ctrl+K) — opsional

**Selesai kalau:** Lighthouse lokal memenuhi target di PRD bagian 6.

## M5 — Rilis

- [ ] Buat repo GitHub dan push (menunggu persetujuan pemilik)
- [ ] Import ke Vercel, cek preview
- [ ] Jalankan checklist di [SECURITY.md](../SECURITY.md#8-checklist-sebelum-rilis)
- [ ] Lighthouse di URL production
- [ ] Kirim URL ke dosen

## Setelah v1 (ide)

- Form kontak yang benar-benar mengirim email
- Domain sendiri
- Versi Bahasa Inggris
- Vercel Web Analytics
