"use client"

import { ArrowUp } from "lucide-react"
import { useState } from "react"
import CountUp from "@/components/ui/count-up"

/** Letak (%), ukuran (em), dan jeda (detik) tiap panah di angka besar. */
const PANAH = [
  [2, 0.2, 0],
  [20, 0.28, 0.35],
  [39, 0.18, 0.15],
  [57, 0.26, 0.5],
  [76, 0.2, 0.25],
  [92, 0.3, 0.05],
]

/** Angka yang menghitung naik. Selama menghitung warnanya hijau dan panahnya naik. Gayanya di globals.css (.angka-naik). */
export function AngkaNaik({ angka, akhiran, teks, koma, besar }: { angka: number; akhiran: string; teks: string; koma?: boolean; besar?: boolean }) {
  const [naik, setNaik] = useState(false)

  return (
    <span className="angka-naik" data-naik={naik ? "" : undefined}>
      <span className="sr-only">
        {teks}
      </span>
      <span aria-hidden>
        {besar ? (
          PANAH.map(([kiri, ukuran, jeda]) => (
            <ArrowUp
              key={kiri}
              strokeWidth={3.5}
              className="panah-naik"
              style={{ left: `${kiri}%`, width: `${ukuran}em`, height: `${ukuran}em`, animationDelay: `${jeda}s` }}
            />
          ))
        ) : (
          <ArrowUp strokeWidth={3.5} className="panah-naik panah-kecil" />
        )}
        {/* Menunggu sebentar sampai bloknya dibuka kursor pemandu. */}
        <CountUp to={angka} decimalMark={koma ? "," : "."} delay={0.5} duration={besar ? 2.6 : 2} easing="easeOut" onStart={() => setNaik(true)} onEnd={() => setNaik(false)} />
        {/* Kata seperti "juta" dikecilkan di angka besar, supaya muat satu baris. */}
        <span className={besar && akhiran.startsWith(" ") ? "text-[0.42em] tracking-[-0.05em]" : undefined}>{akhiran}</span>
      </span>
    </span>
  )
}
