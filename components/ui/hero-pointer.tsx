"use client"

import { useCallback } from "react"

const ARAH = [
  [-70, -35],
  [70, -30],
  [60, 45],
  [-60, 45],
  [10, -70],
  [-15, 70],
]

/** Kursor panah: datang dari arah acak, menunggu selama mengetik, lalu pergi lagi. */
export function HeroPointer({
  mulai,
  selesai,
  pergi,
}: {
  mulai: number
  selesai: number
  pergi: number
}) {
  // Arah diacak di browser supaya halaman tetap bisa dibuat statis.
  const acak = useCallback((el: HTMLSpanElement | null) => {
    if (!el) return
    const [x, y] = ARAH[Math.floor(Math.random() * ARAH.length)]
    el.style.setProperty("--fx", `${x}vw`)
    el.style.setProperty("--fy", `${y}vh`)
  }, [])

  return (
    <span
      ref={acak}
      aria-hidden
      className="hero-pointer"
      style={
        {
          "--mulai": `${mulai}s`,
          "--selesai": `${selesai}s`,
          "--pergi": `${pergi}s`,
        } as React.CSSProperties
      }
    >
      <svg viewBox="0 0 24 28" className="size-full" fill="none">
        <path
          d="M2 2v21l5.6-5.2 3.7 8.4 3.3-1.5-3.7-8.3H19z"
          fill="#fff"
          stroke="#0c0c0b"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}
