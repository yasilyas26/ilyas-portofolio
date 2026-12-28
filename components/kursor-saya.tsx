"use client"

import { useEffect, useRef } from "react"
import { KursorNama } from "@/components/stiker"

/**
 * Mouse pengunjung jadi kursor bernama. Di layar sentuh tidak tampil. Di kolom tulisan dan dialog
 * kembali ke kursor biasa, karena dialog selalu di atas elemen lain. Gayanya di globals.css (.kursor-saya).
 */
export function KursorSaya({ nama }: { nama: string }) {
  const kursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const k = kursor.current
    if (!k) return
    const akar = document.documentElement

    const gerak = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const el = e.target instanceof Element ? e.target : null
      akar.dataset.kursorSaya = ""
      k.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      k.toggleAttribute("data-tampil", !el?.closest("textarea, dialog"))
      k.toggleAttribute("data-tautan", !!el?.closest("a, button, summary"))
    }
    const tekan = () => k.setAttribute("data-klik", "")
    const lepas = () => k.removeAttribute("data-klik")
    const keluar = () => k.removeAttribute("data-tampil")

    addEventListener("pointermove", gerak, { passive: true })
    addEventListener("pointerdown", tekan)
    addEventListener("pointerup", lepas)
    addEventListener("pointercancel", lepas)
    akar.addEventListener("pointerleave", keluar)
    return () => {
      removeEventListener("pointermove", gerak)
      removeEventListener("pointerdown", tekan)
      removeEventListener("pointerup", lepas)
      removeEventListener("pointercancel", lepas)
      akar.removeEventListener("pointerleave", keluar)
      delete akar.dataset.kursorSaya
      keluar()
    }
  }, [])

  return (
    <div ref={kursor} aria-hidden className="kursor-saya">
      <KursorNama nama={nama} />
    </div>
  )
}
