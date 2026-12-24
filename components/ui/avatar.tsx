"use client"

import Image from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

/** Foto bulat, dipotong di wajah. Latarnya abu-abu saat gelap supaya rambut terlihat, tanpa warna saat terang. Kerangka berkilau tampil sampai fotonya selesai dimuat. */
export function Avatar({ src, className }: { src: string; className?: string }) {
  const [selesai, setSelesai] = useState(false)

  return (
    <span
      className={cn(
        "relative size-9 shrink-0 overflow-hidden rounded-full",
        selesai ? "dark:bg-[#8a877f]" : "kerangka",
        className,
      )}
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="80px"
        onLoad={() => setSelesai(true)}
        onError={() => setSelesai(true)}
        className={cn(
          "origin-[46%_6%] scale-[1.75] object-cover object-top brightness-110 transition-opacity duration-300",
          !selesai && "opacity-0",
        )}
      />
    </span>
  )
}
