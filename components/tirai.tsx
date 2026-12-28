"use client"

import { useEffect, useState } from "react"

const KOLOM = 8
/** Lama gerak kolom di globals.css (.tirai), termasuk selisih kolom terakhir (milidetik). */
export const LAMA_TIRAI = 950
/** Batas menunggu gambar dan font saat halaman baru dibuka. */
const TUNGGU = 3000
/** Persennya selalu sempat terlihat berjalan. */
const MINIMAL = 900

/** Kolom ungu yang menutup layar, dengan persen dan bar pemuatan. */
export function Tirai({ fase, awal }: { fase: "tutup" | "buka"; awal?: boolean }) {
  return (
    <div aria-hidden data-fase={fase} data-awal={awal ? "" : undefined} className="tirai">
      {Array.from({ length: KOLOM }, (_, i) => (
        <span key={i} className="tirai-kolom" style={{ "--i": i } as React.CSSProperties} />
      ))}
      <div className="tirai-isi">
        <p className="tirai-persen" />
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
          <div className="tirai-bar" />
        </div>
      </div>
    </div>
  )
}

/**
 * Tirai untuk halaman yang dibuka langsung atau dimuat ulang: sudah ada di HTML dari server, lalu terangkat
 * begitu halamannya selesai dimuat. Dari halaman lain tidak tampil, karena di sana ada tirai dari preloader.tsx.
 */
export function TiraiAwal() {
  const [fase, setFase] = useState<"tutup" | "buka" | null>(() =>
    typeof document === "undefined" || document.querySelector(".tirai[data-awal]") ? "tutup" : null,
  )

  useEffect(() => {
    if (fase === "buka") {
      const waktu = setTimeout(() => setFase(null), LAMA_TIRAI + 300)
      return () => clearTimeout(waktu)
    }
    if (!fase) return
    let waktu: ReturnType<typeof setTimeout> | undefined
    const buka = () => {
      clearTimeout(waktu)
      waktu = setTimeout(() => setFase("buka"), Math.max(0, MINIMAL - performance.now()))
    }
    if (document.readyState === "complete") buka()
    else {
      waktu = setTimeout(buka, TUNGGU)
      addEventListener("load", buka)
    }
    return () => {
      clearTimeout(waktu)
      removeEventListener("load", buka)
    }
  }, [fase])

  return fase && <Tirai fase={fase} awal />
}
