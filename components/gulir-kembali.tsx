"use client"

import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef } from "react"
import { GANTI_ALAMAT } from "@/lib/gulir"

/** Lama turunnya mengikuti jarak, dalam batas ini (milidetik). */
const LAMA = { min: 800, maks: 1700 }
/** Batas menunggu halaman yang isinya belum lengkap. */
const TUNGGU = 3000

const halus = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Tombol kembali atau maju: halamannya tampil dari atas, lalu bergulir turun ke posisi terakhir dilihat.
 * Berhenti begitu pengunjung menggulir sendiri. Kalau gerakan dikurangi, langsung ke posisinya.
 */
export function GulirKembali() {
  const pathname = usePathname()
  const posisi = useRef(new Map<string, number>())
  /** Posisi yang dituju setelah tombol kembali, sampai halamannya tampil. */
  const tujuan = useRef<number | null>(null)
  const tampil = useRef({ pathname, sejak: 0 })
  /** Alamat menurut Next. Tidak ikut berubah saat gantiAlamat (lib/gulir.ts), padahal halamannya sama. */
  const alamatNext = useRef(pathname)
  const henti = useRef<(() => void) | null>(null)

  useEffect(() => {
    const catat = () => {
      // Setelah tombol kembali alamatnya sudah berganti, tetapi yang terlihat masih halaman lama.
      if (tujuan.current === null && !henti.current && location.pathname === tampil.current.pathname)
        posisi.current.set(location.pathname, scrollY)
    }
    const mundur = (e: PopStateEvent) => {
      const y = posisi.current.get(location.pathname)
      // Tidak tercatat, misalnya setelah dimuat ulang: posisinya diurus browser.
      if (y === undefined) return
      if (location.pathname !== alamatNext.current) tujuan.current = y
      // Halaman yang masih tersimpan bisa sudah tampil sebelum pendengar ini dipanggil.
      else if (location.pathname !== tampil.current.pathname || tampil.current.sejak >= e.timeStamp) {
        tampil.current.pathname = location.pathname
        henti.current?.()
        henti.current = turun(y, () => (henti.current = null))
      }
    }
    const ganti = () => {
      tampil.current.pathname = location.pathname
    }
    // Halamannya bisa sudah digulir sebelum ini terpasang.
    catat()
    addEventListener("scroll", catat, { passive: true })
    addEventListener("popstate", mundur)
    addEventListener(GANTI_ALAMAT, ganti)
    return () => {
      removeEventListener("scroll", catat)
      removeEventListener("popstate", mundur)
      removeEventListener(GANTI_ALAMAT, ganti)
    }
  }, [])

  useLayoutEffect(() => {
    alamatNext.current = pathname
    tampil.current = { pathname, sejak: performance.now() }
    const y = tujuan.current
    tujuan.current = null
    if (y !== null) henti.current = turun(y, () => (henti.current = null))
    return () => henti.current?.()
  }, [pathname])

  return null
}

/** Bergulir dari atas ke y. Mengembalikan fungsi untuk menghentikannya. */
function turun(y: number, usai: () => void) {
  const langsung = y < 80 || matchMedia("(prefers-reduced-motion: reduce)").matches
  const lama = langsung ? 0 : Math.max(LAMA.min, Math.min(LAMA.maks, y * 0.6))
  let mulai = 0
  let bingkai = 0
  const selesai = () => {
    cancelAnimationFrame(bingkai)
    for (const e of ["wheel", "touchstart", "pointerdown", "keydown"]) removeEventListener(e, selesai)
    usai()
  }
  const langkah = (kini: number) => {
    mulai ||= kini
    const t = lama ? Math.min(1, (kini - mulai) / lama) : 1
    scrollTo({ top: y * halus(t), behavior: "instant" })
    if (t < 1 || (scrollY < y - 2 && kini - mulai < TUNGGU)) bingkai = requestAnimationFrame(langkah)
    else selesai()
  }
  scrollTo({ top: langsung ? y : 0, behavior: "instant" })
  bingkai = requestAnimationFrame(langkah)
  for (const e of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(e, selesai, { passive: true })
  return selesai
}
