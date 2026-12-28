"use client"

import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

// Jarak geser tombol bulatnya: rel 60 x 32, tombol 24, tepi 4.
const AWAL = 4
const AKHIR = 32

const lonjong = (v: number) => 1 + Math.min(0.4, Math.abs(v) / 600) * 0.36

/**
 * Status kerja dengan saklar yang menyala sendiri saat halaman dibuka. Saklarnya hiasan, jadi tidak bisa ditekan.
 * Gerak lonjongnya dari SquishSwitch, React Bits. Hanya tombol bulatnya yang hijau, relnya mengikuti tema.
 */
export function StatusKerja({ teks }: { teks: string }) {
  const [nyala, setNyala] = useState(false)
  const diam = useReducedMotion()
  const x = useMotionValue(AWAL)
  const laju = useSpring(useVelocity(x), { stiffness: 320, damping: 40, mass: 0.6 })
  const scaleX = useTransform(laju, lonjong)
  const scaleY = useTransform(laju, (v) => 1 / lonjong(v))

  useEffect(() => {
    const waktu = setTimeout(() => {
      setNyala(true)
      if (diam) x.jump(AKHIR)
      else animate(x, AKHIR, { type: "spring", stiffness: 320, damping: 29, mass: 0.9 })
    }, 1600)
    return () => clearTimeout(waktu)
  }, [diam, x])

  return (
    <p className="flex items-center gap-3 text-sm font-medium whitespace-nowrap">
      {teks}
      <span aria-hidden className="relative h-8 w-15 rounded-full bg-foreground/12 shadow-[inset_0_1px_3px_rgb(0_0_0/16%)]">
        <motion.span
          style={{ x, scaleX, scaleY }}
          className={cn(
            "absolute top-1 left-0 size-6 rounded-full shadow-[0_1px_2px_rgb(0_0_0/14%),0_3px_6px_-2px_rgb(0_0_0/25%)] transition-colors duration-300",
            nyala ? "bg-[#22c55e]" : "bg-muted-foreground",
          )}
        />
      </span>
    </p>
  )
}
