"use client"

import { useState } from "react"
import { GambarBesar, type Diperbesar } from "@/components/gambar-besar"
import type { GambarGaleri } from "@/content/proyek"
import { cn } from "@/lib/utils"

/** Pembungkus gambar kecil. Diklik, gambarnya membesar di atas halaman yang sama. */
export function BisaDiperbesar({
  gambar: { src, width, height },
  nama,
  ket = "",
  tutup,
  className,
  children,
}: {
  gambar: GambarGaleri
  nama: string
  ket?: string
  /** Nama tombol tutup untuk pembaca layar. */
  tutup: string
  className?: string
  children: React.ReactNode
}) {
  const [besar, setBesar] = useState<Diperbesar | null>(null)
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={(e) => {
          const dari = e.currentTarget.querySelector("img")
          if (dari) setBesar({ src, width, height, nama, ket, dari })
        }}
        className={cn("block w-full cursor-zoom-in overflow-hidden rounded-2xl border", className)}
      >
        {children}
      </button>
      {besar && <GambarBesar gambar={besar} tutup={tutup} onTutup={() => setBesar(null)} />}
    </>
  )
}
