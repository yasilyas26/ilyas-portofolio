"use client"

import { X } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef } from "react"

/** `dari`: gambar kecil yang diklik, tempat asal membesarnya. */
export type Diperbesar = { src: string; width: number; height: number; nama: string; dari: HTMLImageElement }

/** Gambar yang membesar dari kartunya ke tengah layar, dan mengecil lagi ke sana saat ditutup. Klik di mana saja untuk menutup. */
export function GambarBesar({ gambar, tutup, onTutup }: { gambar: Diperbesar; tutup: string; onTutup: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { src, width, height, nama, dari } = gambar

  const gerak = (arah: "normal" | "reverse") => {
    const el = dialog.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const a = dari.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    const geser = `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px)`
    return el.animate([{ transform: `${geser} scale(${a.width / b.width})` }, { transform: "none" }], {
      duration: arah === "normal" ? 380 : 240,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      direction: arah,
      fill: "both",
    })
  }

  useEffect(() => {
    const el = dialog.current
    if (!el || el.open) return
    el.showModal()
    const animasi = gerak("normal")
    return () => {
      animasi?.cancel()
      el.close()
    }
    // Dipasang baru untuk tiap gambar, jadi cukup sekali.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const kembali = () => {
    const usai = () => {
      // Ditutup dulu, supaya fokusnya kembali ke kartunya.
      dialog.current?.close()
      onTutup()
    }
    const animasi = gerak("reverse")
    if (animasi) animasi.onfinish = usai
    else usai()
  }

  return (
    <dialog
      ref={dialog}
      aria-label={nama}
      onCancel={(e) => {
        e.preventDefault()
        kembali()
      }}
      onClick={kembali}
      className="m-auto cursor-zoom-out overflow-hidden rounded-2xl bg-cover text-white backdrop:bg-black/80"
      style={{
        width: `min(${(92 * width) / height}dvh, 100vw - 2rem)`,
        aspectRatio: width / height,
        // Gambar kecilnya sudah dimuat, jadi tampil dulu selama yang besar menyusul.
        backgroundImage: `url("${dari.currentSrc}")`,
      }}
    >
      <Image src={src} alt={nama} fill sizes={`min(${Math.round((92 * width) / height)}vh, 100vw)`} className="object-cover" />
      <button type="button" aria-label={tutup} className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-black/65">
        <X aria-hidden className="size-5" />
      </button>
    </dialog>
  )
}
