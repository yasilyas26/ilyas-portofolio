"use client"

import Image from "next/image"

/** Kata yang memunculkan foto saat disorot, difokus, atau disentuh. Fotonya mengikuti kursor. Gayanya di globals.css (.intip). */
export function IntipFoto({ foto, children }: { foto: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="intip"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return
        const kotak = e.currentTarget.getBoundingClientRect()
        // -1 di tepi kiri kata, 1 di tepi kanan.
        const x = ((e.clientX - kotak.left) / kotak.width) * 2 - 1
        e.currentTarget.style.setProperty("--x", String(Math.max(-1, Math.min(1, x))))
      }}
    >
      {children}
      <span aria-hidden className="intip-kartu">
        <Image src={foto} alt="" fill sizes="240px" className="object-cover object-top" />
      </span>
    </button>
  )
}
