"use client"

import { Fragment, useEffect, useId, useRef } from "react"
import { cn } from "@/lib/utils"

/** Kecepatan biasa, dalam satuan gambar per detik. */
const LAJU = 70
/** Saat digulir jalannya mundur: paling pelan, paling cepat, dan pengaruh kecepatan gulirnya. */
const MUNDUR = { min: 160, maks: 900, kali: 0.35 }
/** Dianggap berhenti menggulir setelah sekian milidetik. */
const JEDA = 140
/** Cukup untuk menutup jalurnya, berapa pun panjang tulisannya. */
const PANJANG = 90

const JALUR = "M-120 80 C 220 -30, 470 235, 810 200 S 1370 20, 1720 165"

/**
 * Rel bergelombang dengan tulisan yang berjalan mengikuti lengkungannya. Saat halaman digulir, tulisannya
 * tertahan lalu berbalik arah, dan kembali seperti biasa setelah gulirnya berhenti.
 * Diam kalau tidak terlihat atau gerakan dikurangi. Hiasan saja: tulisannya harus ada juga di tempat lain.
 */
export function TeksJalur({ daftar, className }: { daftar: { teks: string; kelas?: string }[]; className?: string }) {
  const id = useId()
  const svg = useRef<SVGSVGElement>(null)
  const panjang = daftar.reduce((jumlah, d) => jumlah + d.teks.length + 7, 0)
  // Satu putaran tambahan, untuk menutup yang sudah lewat.
  const ulang = Math.ceil(PANJANG / Math.max(1, panjang)) + 1

  useEffect(() => {
    const el = svg.current
    const teks = el?.querySelector("textPath")
    if (!el || !teks || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let bingkai = 0
    let lalu = 0
    let geser = 0
    let gulir = scrollY
    let laju = LAJU
    let terakhir = -Infinity
    let cepat = 0
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000)
      lalu = kini
      // Dihitung tiap kali, karena lebarnya berubah begitu fontnya selesai dimuat.
      const satu = teks.getComputedTextLength() / ulang
      if (scrollY !== gulir) {
        terakhir = kini
        cepat = Math.abs(scrollY - gulir) / Math.max(dt, 0.008)
        gulir = scrollY
      }
      const tuju = kini - terakhir < JEDA ? -Math.min(MUNDUR.maks, MUNDUR.min + cepat * MUNDUR.kali) : LAJU
      laju += (tuju - laju) * (1 - Math.exp(-dt * 7))
      if (satu > 0) {
        geser = (((geser + laju * dt) % satu) + satu) % satu
        teks.setAttribute("startOffset", String(-geser))
      }
      bingkai = requestAnimationFrame(langkah)
    }
    const pengamat = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(bingkai)
      if (!e.isIntersecting) return
      lalu = performance.now()
      gulir = scrollY
      bingkai = requestAnimationFrame(langkah)
    })
    pengamat.observe(el)
    return () => {
      pengamat.disconnect()
      cancelAnimationFrame(bingkai)
    }
  }, [ulang])

  if (!daftar.length) return null
  return (
    <svg ref={svg} aria-hidden viewBox="0 0 1600 260" className={className}>
      {/* Di layar sempit relnya di depan foto, dan yang di bawah garis atasnya ditutup supaya fotonya tidak tembus. */}
      <path d={`${JALUR} L 1720 260 L -120 260 Z`} fill="var(--background)" className="lg:hidden" />
      <path d={JALUR} fill="none" stroke="var(--background)" strokeWidth="92" className="lg:hidden" />
      {/* Dua garis relnya: garis tebal yang tengahnya dilubangi, supaya jaraknya selalu sama. */}
      <mask id={`${id}rel`} maskUnits="userSpaceOnUse" x="-200" y="-100" width="2000" height="460">
        <path d={JALUR} fill="none" stroke="#fff" strokeWidth="94" />
        <path d={JALUR} fill="none" stroke="#000" strokeWidth="90" />
      </mask>
      <path id={id} d={JALUR} fill="none" stroke="currentColor" strokeWidth="94" mask={`url(#${id}rel)`} />
      <text dy="0.35em" fill="currentColor" className="text-[52px] font-semibold tracking-tight whitespace-pre select-none">
        <textPath href={`#${id}`}>
          {Array.from({ length: ulang }, () => daftar)
            .flat()
            .map((d, i) => (
              <Fragment key={i}>
                <tspan className={cn("fill-current", d.kelas)}>{d.teks}</tspan>
                {"   ✦   "}
              </Fragment>
            ))}
        </textPath>
      </text>
    </svg>
  )
}
