"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { startTransition, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { BarMuat } from "@/components/bar-muat"
import { cn } from "@/lib/utils"

/** Lama bar tampil sebelum halamannya dibuka (milidetik). */
const JEDA = 700

/** Tautan di layar pilihan: bar pemuatan tampil sebentar, lalu halamannya terbuka. */
export function TautanMuat({
  href,
  className,
  classLayar,
  children,
}: {
  href: string
  className?: string
  /** Kelas untuk layar pemuatannya, misalnya supaya warnanya sama dengan halaman tujuan. */
  classLayar?: string
  children: React.ReactNode
}) {
  const router = useRouter()
  const [memuat, setMemuat] = useState(false)
  const waktu = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Halaman yang ditinggalkan bisa tetap tersimpan, jadi barnya dibersihkan saat pergi.
  useEffect(
    () => () => {
      clearTimeout(waktu.current)
      setMemuat(false)
    },
    [],
  )

  return (
    <>
      <Link
        prefetch
        href={href}
        className={className}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          if (memuat) return
          setMemuat(true)
          waktu.current = setTimeout(() => {
            // Bar baru hilang bersamaan dengan tampilnya halaman tujuan.
            startTransition(() => {
              router.push(href)
              setMemuat(false)
            })
          }, JEDA)
        }}
      >
        {children}
      </Link>
      {memuat &&
        createPortal(
          <div className={cn("fixed inset-0 z-[70] bg-background text-foreground", classLayar)}>
            <BarMuat />
          </div>,
          document.body,
        )}
    </>
  )
}
