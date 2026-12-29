/** Gulir halus ke bagian di halaman ini. Hasilnya false kalau bagiannya tidak ada. */
export function gulirKe(id: string, animasi = true) {
  // Halaman lama bisa masih tersimpan tersembunyi, jadi cari bagian yang tampil.
  const bagian = [...document.querySelectorAll<HTMLElement>(`[id="${id}"]`)].find(
    (el) => el.getClientRects().length > 0,
  )
  if (!bagian) return false
  const halus = animasi && !matchMedia("(prefers-reduced-motion: reduce)").matches
  bagian.scrollIntoView({ behavior: halus ? "smooth" : "auto" })
  return true
}

/** Dikirim ke window setelah gantiAlamat, untuk gulir-kembali.tsx. */
export const GANTI_ALAMAT = "ganti-alamat"

/**
 * Ganti alamat setelah menggulir di halaman yang sama. Lewat prototipe, karena pushState versi Next memicu
 * transisi halaman yang membekukan layar tepat saat gulirnya mulai. Akibatnya usePathname tidak ikut berubah,
 * jadi yang butuh alamat terbaru membaca window.location. State-nya disalin supaya tombol kembali tetap dikenali Next.
 */
export function gantiAlamat(href: string) {
  const { history, location } = window
  if (location.pathname === href) return
  History.prototype.pushState.call(history, history.state, "", href)
  dispatchEvent(new Event(GANTI_ALAMAT))
}

// Bagian yang dituju dari alamat (#tentang) saat situs pertama dibuka.
let tujuan = typeof window === "undefined" ? "" : window.location.hash.slice(1)
// Setelah tombol kembali, posisi gulir terakhir dipertahankan sampai ada klik baru.
let mundur = false
// Posisi yang dikembalikan setelah ganti bahasa.
let posisi = 0

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => (mundur = true), true)
  window.addEventListener("click", () => (mundur = false), true)
}

export const catatPosisi = (y: number) => {
  posisi = y
}

/** Gulir beranda ke tempat yang dituju begitu isinya tampil. */
export function gulirAwal(bagian = "") {
  const id = tujuan || bagian
  const y = posisi
  tujuan = ""
  posisi = 0
  if (y) window.scrollTo(0, y)
  else if (id && !mundur) gulirKe(id, false)
}
