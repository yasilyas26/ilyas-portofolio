"use client"

import Image, { type ImageProps } from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Gambar yang memenuhi kartunya, dengan kerangka berkilau di belakangnya sampai filenya selesai dimuat.
 * `gelap`: untuk kartu yang selalu gelap, warna kerangkanya tidak ikut tema.
 */
export function GambarKartu({ gelap, className, ...props }: { gelap?: boolean } & Omit<ImageProps, "alt" | "fill" | "onLoad" | "onError">) {
  const [selesai, setSelesai] = useState(false)
  const usai = () => setSelesai(true)

  return (
    <>
      {!selesai && <span aria-hidden className={cn("kerangka absolute inset-0", gelap && "[--border:#45454d] [--muted:#26262a]")} />}
      <Image {...props} alt="" fill onLoad={usai} onError={usai} className={cn("object-cover", className)} />
    </>
  )
}
