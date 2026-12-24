"use client"

import Image from "next/image"
import { useState } from "react"
import { cn } from "@/lib/utils"

/** Gambar rasio 16:10 dengan kerangka berkilau sampai filenya selesai dimuat. */
export function Gambar({
  src,
  alt,
  sizes,
  preload,
  className,
}: {
  src: string
  alt: string
  sizes: string
  preload?: boolean
  className?: string
}) {
  const [selesai, setSelesai] = useState(false)

  return (
    <div
      className={cn(
        "relative aspect-[16/10] overflow-hidden border",
        !selesai && "kerangka",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        preload={preload}
        sizes={sizes}
        onLoad={() => setSelesai(true)}
        onError={() => setSelesai(true)}
        className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
      />
    </div>
  )
}
