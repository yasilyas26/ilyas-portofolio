"use client"

import { cn } from "@/lib/utils"

/** Pembungkus map yang condong ke arah mouse. Sudutnya dihitung di globals.css (.map-pilih). */
export function MapMiring({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("map-pilih", className)}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return
        const el = e.currentTarget
        const r = el.getBoundingClientRect()
        const batas = (n: number) => Math.max(-1, Math.min(1, n * 2 - 1)).toFixed(3)
        el.style.setProperty("--mx", batas((e.clientX - r.left) / r.width))
        el.style.setProperty("--my", batas((e.clientY - r.top) / r.height))
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--mx")
        e.currentTarget.style.removeProperty("--my")
      }}
    >
      {children}
    </div>
  )
}
