"use client"

import { useEffect, useRef, useState } from "react"

/** Lama satu kata tampil (milidetik), termasuk waktu berputarnya. */
const LAMA = 2800

/** Perkiraan lebar kata dalam em, supaya tiap kata mengisi lebar yang sama. */
const lebar = (kata: string) =>
  [...kata.toUpperCase()].reduce((jumlah, h) => jumlah + ("MW".includes(h) ? 0.88 : h === "I" ? 0.28 : 0.66), 0)

/**
 * Nama besar yang berganti kata demi kata, hurufnya berputar 3D bergiliran. Berhenti saat tidak terlihat.
 * Hiasan saja: nama lengkapnya harus ada juga di tempat lain. Gayanya di globals.css (.nama-putar).
 */
export function NamaPutar({ nama, className }: { nama: string; className?: string }) {
  const daftar = nama.trim().split(/\s+/)
  const n = daftar.length
  const wadah = useRef<HTMLParagraphElement>(null)
  const [giliran, setGiliran] = useState({ kini: 0, lalu: -1 })

  useEffect(() => {
    const el = wadah.current
    if (!el || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let waktu: ReturnType<typeof setInterval> | undefined
    const pengamat = new IntersectionObserver(([e]) => {
      clearInterval(waktu)
      if (e.isIntersecting) waktu = setInterval(() => setGiliran((g) => ({ kini: (g.kini + 1) % n, lalu: g.kini })), LAMA)
    })
    pengamat.observe(el)
    return () => {
      pengamat.disconnect()
      clearInterval(waktu)
    }
  }, [n])

  return (
    <p ref={wadah} aria-hidden className={className}>
      {daftar.map((kata, k) => (
        <span
          key={k}
          className="nama-putar"
          data-giliran={k === giliran.kini ? "kini" : k === giliran.lalu ? "lalu" : undefined}
          style={{ "--lebar": lebar(kata).toFixed(2) } as React.CSSProperties}
        >
          {[...kata].map((h, i) => (
            <b key={i} style={{ "--i": i } as React.CSSProperties}>
              {h}
            </b>
          ))}
        </span>
      ))}
    </p>
  )
}
