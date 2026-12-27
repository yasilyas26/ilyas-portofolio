"use client"

import { useEffect } from "react"

/** Diisi panel /26, supaya kunjungan pemilik situs dari browser itu tidak ikut dihitung. */
export const TANDA_PEMILIK = "pemilik-situs"
const TANDA_SESI = "sudah-dihitung"

/** Menghitung satu kunjungan per tab, berapa pun halaman yang dibuka. */
export function HitungKunjungan() {
  useEffect(() => {
    try {
      if (localStorage.getItem(TANDA_PEMILIK) || sessionStorage.getItem(TANDA_SESI)) return
      sessionStorage.setItem(TANDA_SESI, "1")
    } catch {
      // Penyimpanan diblokir: tidak bisa tahu sudah dihitung atau belum, jadi dilewati.
      return
    }
    fetch("/api/kunjungan", { method: "POST", keepalive: true }).catch(() => {})
  }, [])
  return null
}
