"use client"

import Link from "next/link"
import { useBukaHalaman } from "@/components/preloader"

/** Tautan di layar pilihan: halamannya terbuka lewat tirai pemuatan (preloader.tsx). */
export function TautanMuat({
  href,
  ringan,
  className,
  children,
}: {
  href: string
  /** Halamannya baru dimuat saat diklik. */
  ringan?: boolean
  className?: string
  children: React.ReactNode
}) {
  const buka = useBukaHalaman()

  return (
    <Link
      prefetch={!ringan}
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        buka(href)
      }}
    >
      {children}
    </Link>
  )
}
