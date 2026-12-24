# DESIGN — Sistem Desain Website Ilyas's Projects

Dokumen ini jadi acuan visual supaya komponen dari tiga library berbeda (Magic UI, Aceternity UI, 21st.dev) tetap terlihat seperti satu website.

## 1. Arah Visual

**Kata kunci:** tegas, tipografis, tenang.

- Default **dark mode**, dengan light mode sebagai alternatif.
- Hitam hangat dan putih gading dengan **satu** warna aksen (ungu lavender). Tanpa gradien teks.
- Layout rata kiri dengan garis pemisah; daftar tugas berupa indeks, bukan 11 kartu seragam.
- Efek dari library dipakai sedikit saja, masing-masing dengan alasan yang jelas.

## 2. Token Warna

Didefinisikan di `app/globals.css`. Komponen selalu memakai token, bukan warna hardcode.

| Token | Dark | Light | Dipakai untuk |
|---|---|---|---|
| `--background` | `#0c0c0b` | `#f7f6f3` | Latar halaman |
| `--foreground` | `#eeece6` | `#141413` | Teks utama |
| `--muted` | `#161614` | `#eeece7` | Hover, latar sekunder |
| `--muted-foreground` | `#9d9a90` | `#5f5d57` | Teks sekunder |
| `--border` | `#2a2925` | `#dcd9d1` | Garis pemisah |
| `--primary` | `#a78bfa` | `#6d28d9` | Aksen: CTA, fokus, nomor tugas |
| `--primary-foreground` | `#0f0720` | `#ffffff` | Teks di atas aksen |

## 3. Tipografi

| Peran | Font | Ukuran (mobile → desktop) | Berat |
|---|---|---|---|
| Nama di hero | Cormorant Garamond Italic | 1.22× display | 500 |
| Display (judul hero) | Satoshi | 40 → 72 px | 700 |
| H1 halaman | Satoshi | 32 → 48 px | 700 |
| H2 section | Satoshi | 24 → 36 px | 600 |
| H3 kartu | Satoshi | 18 → 20 px | 600 |
| Body | Satoshi | 16 px | 400 |
| Kecil / caption | Satoshi | 14 px | 400 |
| Kode, tag, nomor tugas | Geist Mono | 12–14 px | 500 |

Dimuat dengan `next/font/google` (sudah ada di `layout.tsx`), jadi font di-host sendiri dan tidak butuh request ke Google saat runtime. Tinggi baris body 1,6; lebar paragraf maksimal ~70 karakter (`max-w-prose`).

## 4. Layout & Spasi

- Container: `max-w-6xl mx-auto px-4 sm:px-6 lg:px-8`.
- Jarak antar section: `py-20 md:py-28`.
- Skala spasi: kelipatan 4 px (default Tailwind).
- Radius: kartu `rounded-2xl`, tombol `rounded-full` atau `rounded-lg`, badge `rounded-md`.
- Breakpoint: default Tailwind (`sm` 640, `md` 768, `lg` 1024, `xl` 1280).
- Grid tugas: 1 kolom (HP) → 2 kolom (`md`) → 3 kolom (`lg`).

## 5. Pemetaan Komponen ke Section

| Bagian | Komponen | Sumber |
|---|---|---|
| Latar hero | Spotlight | Aceternity UI |
| Garis tegak beranda | GarisLatar | Buatan sendiri |
| Animasi masuk hero | Blur Fade | Magic UI |
| Daftar teknologi | Marquee | Magic UI |
| Tugas pilihan | Magic Card | Magic UI |
| Navbar, daftar tugas, detail, footer | Buatan sendiri | — |

### Aturan Pemakaian Komponen

1. **Satu efek latar berat per layar.** Jangan tumpuk Spotlight + Particles + Meteors di section yang sama.
2. **Sesuaikan warna.** Setelah install, ganti warna hardcode di komponen dengan token dari bagian 2.
3. **Kode masuk ke repo.** Komponen dipasang lewat shadcn CLI ke `components/ui/` (atau `components/magicui/`, `components/aceternity/`) dan boleh diedit. Catat sumbernya di komentar baris pertama file.
4. **Client component seperlunya.** Komponen animasi biasanya butuh `"use client"`; bungkus sekecil mungkin supaya bagian lain tetap Server Component.
5. **Efek berat di-lazy-load** (canvas, WebGL, globe, particles) dengan `next/dynamic` dan hanya di desktop jika perlu.

## 6. Gerak (Motion)

| Jenis | Durasi | Easing |
|---|---|---|
| Hover / tekan | 150–200 ms | `ease-out` |
| Elemen masuk saat scroll | 400–600 ms, jeda antar item 50–80 ms | `ease-out` |
| Transisi besar (modal, lightbox) | 250–300 ms | `ease-in-out` |

- Animasi masuk hanya sekali (`once: true`), tidak berulang setiap scroll.
- **Wajib** menghormati `prefers-reduced-motion`: animasi masuk jadi tampil langsung, efek latar bergerak dimatikan atau dibuat statis. Pakai `useReducedMotion()` dari `motion/react` atau varian Tailwind `motion-reduce:`.
- Tidak ada animasi yang berkedip lebih dari 3 kali per detik.

## 7. Aksesibilitas

- Semua elemen interaktif bisa diakses keyboard, dengan outline fokus yang jelas (`focus-visible:ring-2 ring-[--ring]`).
- Satu `<h1>` per halaman, urutan heading tidak loncat.
- Gambar tugas punya `alt` yang menjelaskan isi, bukan "screenshot".
- Teks di atas efek latar harus tetap terbaca (beri overlay jika perlu).
- Link "skip to content" di awal halaman.
- Ikon tanpa teks wajib punya `aria-label`.

## 8. Gambar

- Pakai `next/image` untuk semua gambar.
- Format WebP/AVIF, thumbnail rasio **16:10**, disimpan di `public/tugas/<slug>/`.
- Gambar di atas lipatan (hero, foto profil) diberi `priority`.

## 9. Wireframe Kasar

```
BERANDA
┌──────────────────────────────────────────────┐
│        [ Floating Navbar ]      [☾]          │
│                                              │
│   Halo, saya <Nama>          ░ spotlight ░   │
│   Mahasiswa Informatika — <animasi teks>     │
│   [ Lihat Tugas ✦ ]  [ Kontak ]              │
├──────────────────────────────────────────────┤
│  Tentang: [foto]  paragraf singkat           │
├──────────────────────────────────────────────┤
│  ← React · TS · Laravel · Figma · ... →      │  marquee
├──────────────────────────────────────────────┤
│  Sorotan Tugas (bento)                       │
│  ┌────────────┬──────┐                       │
│  │  Tugas 7   │ T 3  │                       │
│  ├──────┬─────┴──────┤                       │
│  │ T 10 │  Tugas 11  │                       │
│  └──────┴────────────┘   [ Semua tugas → ]   │
├──────────────────────────────────────────────┤
│  Kontak  (kartu dengan border beam)          │
└──────────────────────────────────────────────┘

/tugas                          /tugas/[slug]
┌────────────────────────┐      ┌────────────────────────┐
│ Semua Tugas  [Grid|TL] │      │ ← Kembali   TUGAS 07   │
│ [filter tag] [cari]    │      │ Judul Tugas            │
│ ┌────┐ ┌────┐ ┌────┐   │      │ tanggal · tag tag tag  │
│ │ 01 │ │ 02 │ │ 03 │   │      │ [ gambar utama ]       │
│ └────┘ └────┘ └────┘   │      │ Deskripsi / Langkah    │
│   ... sampai 11 ...    │      │ Hasil / Pembelajaran   │
└────────────────────────┘      │ [Demo] [Kode] [PDF]    │
                                │ ← T06        T08 →     │
                                └────────────────────────┘
```
