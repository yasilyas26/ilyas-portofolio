"use client"

import { useEffect } from "react"
import { gulirAwal } from "@/lib/gulir"

/**
 * Dipasang di beranda. Menggulir ke `bagian` untuk alamat seperti /en/ui-ux-web/experience. Next menggulir ke #bagian saat halaman dibuka, tetapi kalau yang tampil
 * masih bar pemuatan, bagiannya belum ada. Di sini digulir lagi setelah isinya siap.
 */
export function GulirTujuan({ bagian }: { bagian?: string }) {
  useEffect(() => {
    const bingkai = requestAnimationFrame(() => {
      const adaTujuan = window.location.hash
      gulirAwal(bagian)
      if (!adaTujuan) return
      // Tanpa #bagian di alamat, tombol kembali memakai posisi gulir terakhir.
      // Lewat prototipe, karena versi Next memicu transisi halaman sekali lagi.
      const { history, location } = window
      History.prototype.replaceState.call(history, history.state, "", location.pathname)
    })
    return () => cancelAnimationFrame(bingkai)
  }, [bagian])
  return null
}
