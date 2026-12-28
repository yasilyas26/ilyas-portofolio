"use client"

import { useRouter } from "next/navigation"
import { createContext, startTransition, useCallback, useContext, useEffect, useRef, useState } from "react"
import { LAMA_TIRAI, Tirai } from "@/components/tirai"
import { TANPA_ANIMASI } from "@/lib/transisi"

const Buka = createContext<(href: string) => void>(() => {})

/** Membuka halaman lewat tirai pemuatan. */
export const useBukaHalaman = () => useContext(Buka)

/**
 * Tirai pemuatan: kolom naik bertahap menutup layar, persennya berjalan, lalu kolomnya terangkat
 * begitu halaman tujuan siap. Dipasang di layout paling luar supaya tetap ada saat halamannya berganti.
 */
export function Preloader({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [fase, setFase] = useState<"tutup" | "buka" | null>(null)
  const sibuk = useRef(false)

  const buka = useCallback(
    (href: string) => {
      if (sibuk.current) return
      sibuk.current = true
      setFase("tutup")
      setTimeout(
        () =>
          // Tirainya baru terbuka bersamaan dengan tampilnya halaman tujuan.
          startTransition(() => {
            router.push(href, { transitionTypes: TANPA_ANIMASI })
            setFase("buka")
          }),
        LAMA_TIRAI,
      )
    },
    [router],
  )

  useEffect(() => {
    if (fase !== "buka") return
    const waktu = setTimeout(() => {
      sibuk.current = false
      setFase(null)
    }, LAMA_TIRAI + 300)
    return () => clearTimeout(waktu)
  }, [fase])

  return (
    <Buka value={buka}>
      {children}
      {fase && <Tirai fase={fase} />}
    </Buka>
  )
}
