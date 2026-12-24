# Kebijakan Keamanan

Website ini adalah situs statis: tidak ada login, database, form yang menyimpan data, atau API milik sendiri. Risiko utamanya ada di **header browser**, **dependensi pihak ketiga** (termasuk kode komponen yang disalin dari library UI), **konten tertanam**, dan **kebocoran data pribadi atau secret**.

## 1. Melaporkan Celah Keamanan

Jika menemukan celah keamanan, jangan buka issue publik. Kirim laporan lewat email pemilik yang tercantum di halaman Kontak website, berisi langkah reproduksi dan dampaknya. Laporan akan ditanggapi sebisanya dalam 7 hari.

Versi yang didukung: hanya yang sedang live di production (branch `main`).

## 2. Header Keamanan & CSP

Dipasang lewat `headers()` di `next.config.ts` untuk semua route.

| Header | Nilai |
|---|---|
| `Content-Security-Policy` | lihat di bawah |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), browsing-topics=()` |

### CSP awal

```
default-src 'self';
script-src 'self' 'unsafe-inline';            (+ 'unsafe-eval' hanya di development)
style-src 'self' 'unsafe-inline';
img-src 'self' blob: data:;
font-src 'self';
connect-src 'self';
frame-src <daftar domain demo yang di-whitelist>;
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
upgrade-insecure-requests;
```

**Kenapa tanpa nonce?** CSP berbasis nonce mengharuskan setiap halaman dirender dinamis per request, sehingga halaman tidak bisa disajikan statis dari CDN Vercel. Untuk situs tanpa input pengguna dan tanpa data sensitif, dokumentasi Next.js menyarankan pendekatan tanpa nonce. `'unsafe-inline'` diterima sebagai risiko yang disadari; `style-src 'unsafe-inline'` juga dibutuhkan karena library animasi menulis atribut `style` langsung. Jika nanti ada fitur yang memproses input pengguna, CSP ini dievaluasi ulang (nonce lewat `proxy.ts`, atau SRI eksperimental).

Setiap kali menambah layanan luar (analytics, font eksternal, embed), tambahkan domainnya ke direktif yang tepat saja, jangan longgarkan `default-src`.

Cek hasilnya setelah deploy di https://securityheaders.com dan tab Console browser (tidak boleh ada pelanggaran CSP).

## 3. Konten Tertanam (iframe) & Tautan Keluar

- Demo tugas hanya boleh di-embed dari domain yang terdaftar di `frame-src` (mis. `*.vercel.app` milik sendiri, `github.io` milik sendiri, `www.youtube-nocookie.com`).
- Setiap `<iframe>` diberi `sandbox="allow-scripts allow-same-origin"` (tambah izin lain hanya jika perlu), `loading="lazy"`, dan `referrerpolicy="no-referrer"`.
- Tautan ke luar memakai `target="_blank" rel="noopener noreferrer"`.
- Semua URL di `content/tugas.ts` harus `https://`.

## 4. Dependensi & Supply Chain

Komponen dari **Magic UI, Aceternity UI, dan 21st.dev** disalin ke repo sebagai kode sumber. Kode itu jadi tanggung jawab proyek ini, jadi:

- **Baca kode setiap komponen sebelum di-commit.** Waspadai `dangerouslySetInnerHTML`, `eval`, `new Function`, fetch ke domain asing, atau script dari CDN.
- Khusus **21st.dev**: komponennya buatan komunitas dan kualitasnya beragam. Cek siapa pembuatnya dan dependensi apa yang ikut terpasang.
- Pasang paket npm hanya jika benar-benar dipakai. Sebelum menambah paket: cek jumlah unduhan mingguan, tanggal rilis terakhir, dan pastikan namanya benar (hindari typosquatting).
- Commit `package-lock.json`; Vercel memakai `npm ci`.
- Jalankan `npm audit` sebelum rilis. Celah berstatus *high/critical* di dependensi produksi harus diperbaiki atau dicatat alasannya.
- Aktifkan **Dependabot alerts** di GitHub.
- Selalu pakai versi Next.js yang masih mendapat patch keamanan.

## 5. Secret & Environment Variable

- v1 tidak membutuhkan secret apa pun.
- Jika nanti ada (mis. API key form kontak): simpan di **Vercel → Project Settings → Environment Variables** dan di `.env.local` untuk lokal. File `.env*` sudah di-`.gitignore`.
- Variabel berawalan `NEXT_PUBLIC_` **ikut terkirim ke browser**; jangan pernah taruh secret di sana.
- Jika secret sempat ter-commit: anggap bocor, **ganti (rotate) secret-nya**, baru bersihkan dari riwayat git.

## 6. Privasi & Data Pribadi

- Tampilkan hanya data yang memang ingin dipublikasikan: nama, kampus, email publik, akun sosial media.
- Jangan tampilkan nomor HP pribadi, alamat rumah, NIK/NIM (kecuali diwajibkan dosen), atau tanggal lahir.
- Hapus metadata EXIF (lokasi GPS) dari foto sebelum diunggah ke `public/`.
- Tangkapan layar tugas dicek dulu: jangan sampai ada password, token, email orang lain, atau data teman sekelas.
- Laporan PDF dicek metadata dan isinya sebelum dipublikasikan.
- Jika memakai analytics, pilih yang tidak memakai cookie (mis. Vercel Web Analytics).

## 7. Form Kontak (jika ditambahkan nanti)

Saat ini kontak hanya berupa tautan. Jika form ditambahkan:

- Validasi input di server (mis. dengan `zod`), batasi panjang field.
- Rate limiting dan proteksi bot (honeypot atau Cloudflare Turnstile).
- Kirim lewat Server Action / Route Handler; API key email tidak pernah sampai ke klien.
- Jangan render ulang input pengguna sebagai HTML.

## 8. Checklist Sebelum Rilis

- [ ] `npm run build` dan `npm run lint` lolos
- [ ] `npm audit --omit=dev` tanpa celah high/critical yang belum ditangani
- [ ] Header keamanan muncul di response (cek DevTools → Network)
- [ ] Tidak ada pelanggaran CSP di Console
- [ ] Tidak ada secret atau file `.env` di repo
- [ ] Foto dan screenshot sudah bebas data pribadi & EXIF
- [ ] Semua tautan keluar `https://` dengan `rel="noopener noreferrer"`
- [ ] Kode komponen pihak ketiga sudah dibaca
