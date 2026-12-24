# ARCHITECTURE — Struktur Teknis

## 1. Stack

| Paket | Versi | Fungsi |
|---|---|---|
| `next` | 16.5.x | Framework (App Router) |
| `react`, `react-dom` | 19.x | UI |
| `typescript` | 5.x | Bahasa, mode `strict` |
| `tailwindcss` | 4.x | Styling (via `@tailwindcss/turbopack`) |
| `motion` | terbaru | Animasi, dipakai oleh komponen Magic UI & Aceternity |
| `clsx`, `tailwind-merge` | terbaru | Helper `cn()` untuk gabung class |
| `lucide-react` | terbaru | Ikon |
| `next-themes` | terbaru | Dark/light mode |

Paket tambahan hanya dipasang jika komponen tertentu memintanya (mis. `cobe` untuk globe). Setiap paket baru dicek dulu (lihat [SECURITY.md](../SECURITY.md#4-dependensi--supply-chain)).

> **Catatan Next.js 16:** proyek ini memakai versi Next.js yang lebih baru dari kebanyakan tutorial. Sebelum menulis kode, cek dokumentasi di `node_modules/next/dist/docs/`. Beberapa perbedaan penting tercantum di bagian 6.

## 2. Cara Memasang Komponen UI

Ketiga sumber memakai **shadcn CLI**: kode komponen disalin ke repo, bukan diinstal sebagai paket. Sekali jalan:

```bash
npx shadcn@latest init
```

Lalu tambah komponen sesuai perintah yang tertera di halaman komponen masing-masing situs, contohnya:

```bash
npx shadcn@latest add @magicui/marquee
npx shadcn@latest add @aceternity/spotlight
npx shadcn@latest add "https://21st.dev/r/<author>/<component>"
```

Perintah persisnya selalu salin dari halaman komponen, karena format registry bisa berubah. Setelah install: baca kodenya, ganti warna hardcode ke token, tambahkan komentar sumber di baris pertama.

## 3. Struktur Folder

```
portofolio-app/
├── app/
│   ├── layout.tsx              # Root layout: font, ThemeProvider, Navbar, Footer
│   ├── page.tsx                # Beranda
│   ├── globals.css             # Token warna & tema (lihat DESIGN.md)
│   ├── not-found.tsx           # 404
│   ├── sitemap.ts              # sitemap.xml
│   ├── robots.ts               # robots.txt
│   ├── opengraph-image.tsx     # OG image default
│   ├── tentang/
│   │   └── page.tsx
│   └── tugas/
│       ├── page.tsx            # Daftar 11 tugas
│       └── [slug]/
│           └── page.tsx        # Detail tugas
├── components/
│   ├── ui/                     # Komponen hasil shadcn CLI (Magic UI, Aceternity, 21st.dev)
│   ├── sections/               # Section beranda: hero.tsx, about.tsx, skills.tsx, ...
│   ├── tugas/                  # tugas-card.tsx, tugas-grid.tsx, tugas-timeline.tsx, ...
│   └── layout/                 # navbar.tsx, footer.tsx, theme-toggle.tsx
├── content/
│   ├── profile.ts              # Data profil, skill, sosial media
│   └── tugas.ts                # Data 11 tugas
├── lib/
│   ├── utils.ts                # cn()
│   └── tugas.ts                # getAllTugas(), getTugasBySlug(), getAdjacentTugas()
├── types/
│   └── tugas.ts                # Tipe Tugas
├── public/
│   ├── tugas/<slug>/           # Gambar per tugas
│   ├── profile.webp
│   └── cv.pdf
└── docs/                       # Dokumen proyek (PRD, DESIGN, dll.)
```

## 4. Model Data Tugas

Konten disimpan sebagai data TypeScript bertipe, jadi salah ketik langsung ketahuan saat build.

```ts
// types/tugas.ts
export type TugasLink = {
  label: string
  href: string
  type: "demo" | "repo" | "pdf" | "figma" | "video" | "other"
}

export type Tugas = {
  nomor: number            // 1–11
  slug: string             // "tugas-01-landing-page"
  judul: string
  ringkasan: string        // 1–2 kalimat, tampil di kartu
  tanggal: string          // ISO, "2026-09-15"
  tags: string[]           // ["HTML", "CSS"]
  thumbnail: string        // "/tugas/tugas-01-landing-page/cover.webp"
  gambar?: string[]        // galeri
  deskripsi: string        // soal / tujuan tugas
  langkah?: string[]       // langkah pengerjaan
  hasil?: string
  pembelajaran?: string
  links: TugasLink[]
  unggulan?: boolean       // tampil di bento beranda
  embedUrl?: string        // hanya domain yang di-whitelist, lihat SECURITY.md
}
```

Template pengisian untuk pemilik ada di [CONTENT.md](./CONTENT.md).

## 5. Rendering & Caching

- Semua halaman **statis** (diprerender saat build), karena kontennya dari file di repo. Tidak ada `cookies()`, `headers()`, atau `searchParams` di halaman konten supaya tetap statis.
- `/tugas/[slug]` memakai `generateStaticParams()` yang mengembalikan 11 slug. Dengan Cache Components aktif, fungsi ini **wajib mengembalikan minimal satu param** (array kosong bikin build error).
- Slug yang tidak ada → `notFound()`.
- Komponen animasi = Client Component (`"use client"`), dibungkus sekecil mungkin. Halaman dan pengambilan data tetap Server Component.
- Header keamanan dipasang lewat `headers()` di `next.config.ts`, **bukan** lewat proxy dengan nonce, karena nonce memaksa setiap halaman dirender dinamis (lihat [SECURITY.md](../SECURITY.md#2-header-keamanan--csp)).

## 6. Hal yang Berbeda di Next.js 16

| Topik | Yang berlaku di proyek ini |
|---|---|
| `params` di page/layout | Berupa `Promise`, harus di-`await`: `const { slug } = await params` |
| Cache Components | Aktif (`cacheComponents: true` + `partialPrefetching: true` di `next.config.ts`). Pakai `"use cache"` jika perlu cache; `export const dynamic`, `revalidate`, `runtime` tidak dipakai |
| `generateStaticParams` | Wajib mengembalikan ≥ 1 item karena Cache Components |
| Middleware | Sudah berganti nama jadi **Proxy** (`proxy.ts`). Proyek ini tidak memakainya di v1 |
| Navigasi | Halaman yang ditinggalkan disembunyikan dengan `<Activity>`, bukan di-unmount. State dropdown/menu mobile perlu ditutup saat pindah halaman |

## 7. Deploy (Vercel)

1. Push repo ke GitHub.
2. Import repo di Vercel → framework terdeteksi otomatis sebagai Next.js.
3. Branch `main` = production; setiap pull request dapat preview URL.
4. Tidak ada environment variable yang dibutuhkan di v1. Jika nanti ada (mis. form kontak), simpan di Vercel Project Settings, **bukan** di repo.

Sebelum merge ke `main`: `npm run lint` dan `npm run build` harus lolos.

## 8. Konvensi Kode

- Nama file: `kebab-case.tsx`; nama komponen: `PascalCase`.
- Import pakai alias `@/` (sudah diset di `tsconfig.json`).
- Tidak ada `any`; tipe dari `types/`.
- Commit pakai format singkat: `feat: ...`, `fix: ...`, `docs: ...`, `style: ...`, `chore: ...`.
