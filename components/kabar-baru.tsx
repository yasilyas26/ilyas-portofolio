"use client"

import { RefreshCw, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const JEDA = 60_000

/** Pemberitahuan untuk pengunjung yang sedang membuka situs saat isinya diperbarui. Halamannya tidak dimuat ulang sendiri. */
export function KabarBaru({ pesan, tombol, tutup }: { pesan: string; tombol: string; tutup: string }) {
  const awal = useRef<string | null>(null)
  const [baru, setBaru] = useState<string | null>(null)

  useEffect(() => {
    let terakhir = 0
    const cek = async () => {
      // Tab yang tidak dilihat tidak perlu bertanya terus.
      if (document.hidden || Date.now() - terakhir < JEDA / 4) return
      terakhir = Date.now()
      try {
        const res = await fetch("/api/versi", { cache: "no-store" })
        if (!res.ok) return
        const { versi } = (await res.json()) as { versi: string }
        awal.current ??= versi
        setBaru(versi === awal.current ? null : versi)
      } catch {
        // Sedang offline. Dicek lagi nanti.
      }
    }
    cek()
    const jam = setInterval(cek, JEDA)
    document.addEventListener("visibilitychange", cek)
    return () => {
      clearInterval(jam)
      document.removeEventListener("visibilitychange", cek)
    }
  }, [])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-4 z-50 flex justify-center">
      {baru && (
        <div className="blur-fade pointer-events-auto flex max-w-full items-center gap-2 rounded-3xl border bg-background p-2 pl-5 text-sm font-medium shadow-xl shadow-black/25 dark:bg-muted">
          <span className="min-w-0">{pesan}</span>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="group flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2.5 font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <RefreshCw aria-hidden className="size-4 transition-transform duration-500 group-hover:rotate-180 motion-reduce:transition-none" />
            {tombol}
          </button>
          <button
            type="button"
            aria-label={tutup}
            onClick={() => {
              awal.current = baru
              setBaru(null)
            }}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-foreground/10"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}
