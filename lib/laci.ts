import { useEffect, useRef, type MouseEvent, type TouchEvent } from "react"

/** Laci menu dari kanan (.laci di globals.css). Ditutup lewat klik di luarnya, usapan ke kanan, atau saat layar selebar `batas`. */
export function useLaci(batas: string) {
  const ref = useRef<HTMLDialogElement>(null)
  const sentuh = useRef({ x: 0, y: 0 })
  const tutup = () => ref.current?.close()

  useEffect(() => {
    const el = ref.current
    // Di layar lebar tombolnya hilang, jadi laci yang masih terbuka ikut ditutup.
    const lebar = window.matchMedia(`(min-width: ${batas})`)
    const cek = () => lebar.matches && el?.close()
    lebar.addEventListener("change", cek)
    return () => {
      lebar.removeEventListener("change", cek)
      el?.close()
    }
  }, [batas])

  return {
    buka: () => ref.current?.showModal(),
    tutup,
    laci: {
      ref,
      // Isi laci menutupi seluruh dialog, jadi klik yang kena dialognya langsung berarti di luar laci.
      onClick: (e: MouseEvent) => {
        if (e.target === e.currentTarget) tutup()
      },
      onTouchStart: (e: TouchEvent) => {
        sentuh.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      },
      onTouchEnd: (e: TouchEvent) => {
        const x = e.changedTouches[0].clientX - sentuh.current.x
        const y = e.changedTouches[0].clientY - sentuh.current.y
        if (x > 60 && x > Math.abs(y) * 1.5) tutup()
      },
    },
  }
}
