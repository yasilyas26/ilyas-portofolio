"use client"

import { X } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef } from "react"

/** `dari`: gambar kecil yang diklik, tempat asal membesarnya. */
export type Diperbesar = { src: string; width: number; height: number; nama: string; ket: string; dari: HTMLImageElement }

/** Nama dan keterangan di bawah karya yang dibuka besar, supaya tidak menutupi karyanya. */
export function Keterangan({ nama, ket }: { nama: string; ket: string }) {
  return (
    // Lebarnya ikut karyanya, bukan sebaliknya.
    <div className="w-0 min-w-full bg-[#17141f] px-4 py-3">
      <p className="leading-tight font-bold text-balance">{nama}</p>
      {ket && <p className="mt-0.5 text-sm text-white/75">{ket}</p>}
    </div>
  )
}

/** Gambar yang membesar dari kartunya ke tengah layar, dan mengecil lagi ke sana saat ditutup. Klik di mana saja untuk menutup. */
export function GambarBesar({ gambar, tutup, onTutup }: { gambar: Diperbesar; tutup: string; onTutup: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const bingkai = useRef<HTMLDivElement>(null)
  const { src, width, height, nama, ket, dari } = gambar

  const gerak = (arah: "normal" | "reverse") => {
    const el = dialog.current
    if (!el || !bingkai.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const a = dari.getBoundingClientRect()
    const b = el.getBoundingClientRect()
    const g = bingkai.current.getBoundingClientRect()
    // Yang terkecil, karena gambar di kartunya bisa lebih sempit dari kotaknya (object-contain).
    const pas = getComputedStyle(dari).objectFit === "contain"
    const skala = pas ? Math.min(a.width / g.width, a.height / g.height) : a.width / g.width
    // Yang ditepatkan ke kartunya gambarnya saja. Keterangan ada di bawahnya, jadi tengahnya beda dengan tengah dialog.
    const y = b.y + b.height / 2
    const geser = `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - y - skala * (g.y + g.height / 2 - y)}px)`
    return el.animate([{ transform: `${geser} scale(${skala})` }, { transform: "none" }], {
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
      className="m-auto cursor-zoom-out overflow-x-hidden overflow-y-auto rounded-2xl bg-[#17141f] text-white backdrop:bg-black/80"
      // 6rem untuk keterangan di bawah gambarnya.
      style={{ width: `min((92dvh - 6rem) * ${width / height}, 100vw - 2rem)` }}
    >
      <div
        ref={bingkai}
        className="relative bg-cover"
        // Gambar kecilnya sudah dimuat, jadi tampil dulu selama yang besar menyusul.
        style={{ aspectRatio: width / height, backgroundImage: `url("${dari.currentSrc}")` }}
      >
        <Image src={src} alt={nama} fill sizes={`min(${Math.round((92 * width) / height)}vh, 100vw)`} className="object-cover" />
      </div>
      <Keterangan nama={nama} ket={ket} />
      <button type="button" aria-label={tutup} className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-black/65">
        <X aria-hidden className="size-5" />
      </button>
    </dialog>
  )
}
