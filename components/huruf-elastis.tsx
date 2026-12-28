"use client"

import { useEffect, useRef } from "react"

/** Pegas tiap huruf ke tempatnya, tarikan ke huruf tetangga, dan redamannya. */
const PEGAS = 190
const TARIKAN = 110
const REDAM = 8.5

/**
 * Huruf yang elastis: terangkat saat dilewati mouse, bisa ditarik dan dilempar, dan bergetar beruntun saat
 * diklik. Huruf di sebelahnya ikut tertarik. Diam kalau gerakan dikurangi. Warnanya di globals.css (.judul-timbul).
 */
export function HurufElastis({ teks }: { teks: string }) {
  const daftar = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    const el = daftar.current.filter((h) => h !== null)
    const induk = el[0]?.parentElement
    if (!induk || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const huruf = el.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }))
    /** Mouse di atas katanya, relatif ke kotaknya. */
    let sentuh: number | null = null
    let pegang: { i: number; id: number; x0: number; y0: number; x: number; y: number; jauh: boolean } | null = null
    let bingkai = 0
    let lalu = 0

    const langkah = (kini: number) => {
      const em = parseFloat(getComputedStyle(induk).fontSize)
      // Tab yang lama ditinggal tidak membuat hurufnya melompat.
      const dt = Math.min(0.032, (kini - lalu) / 1000 || 0.016) / 3
      lalu = kini
      for (let s = 0; s < 3; s++) {
        const lama = huruf.map((h) => ({ x: h.x, y: h.y }))
        huruf.forEach((h, i) => {
          if (pegang?.i === i) {
            // Makin jauh ditarik, makin berat.
            const [dx, dy] = [pegang.x - pegang.x0, pegang.y - pegang.y0]
            const berat = 1 + Math.hypot(dx, dy) / (em * 2.5)
            const [tx, ty] = [dx / berat, dy / berat]
            h.vx = (tx - h.x) * 28
            h.vy = (ty - h.y) * 28
          } else {
            const kiri = lama[i - 1] ?? { x: 0, y: 0 }
            const kanan = lama[i + 1] ?? { x: 0, y: 0 }
            const jarak = sentuh === null || pegang ? Infinity : (sentuh - el[i].offsetLeft - el[i].offsetWidth / 2) / (em * 0.7)
            const angkat = -0.14 * em * Math.exp(-jarak * jarak)
            h.vx += (-PEGAS * h.x + TARIKAN * (kiri.x + kanan.x - 2 * h.x) - REDAM * h.vx) * dt
            h.vy += (-PEGAS * (h.y - angkat) + TARIKAN * (kiri.y + kanan.y - 2 * h.y) - REDAM * h.vy) * dt
          }
          h.x += h.vx * dt
          h.y += h.vy * dt
        })
      }

      let bergerak = pegang !== null
      huruf.forEach((h, i) => {
        // Yang cepat memanjang ke arah geraknya, dan miring mengikuti tetangganya.
        const pipih = Math.max(-0.22, Math.min(0.22, (Math.abs(h.vy) - Math.abs(h.vx)) / (em * 32)))
        const miring = (((huruf[i + 1] ?? h).y - (huruf[i - 1] ?? h).y) / em) * 16
        const tegang = Math.min(70, Math.round((Math.hypot(h.x, h.y) / em) * 9) * 10)
        el[i].style.transform = `translate(${h.x.toFixed(2)}px, ${h.y.toFixed(2)}px) rotate(${miring.toFixed(2)}deg) scale(${(1 - pipih).toFixed(3)}, ${(1 + pipih).toFixed(3)})`
        el[i].style.setProperty("--tegang", `${tegang}%`)
        if (Math.hypot(h.vx, h.vy) > 1) bergerak = true
      })
      bingkai = 0
      if (bergerak) bangun()
    }
    const bangun = () => {
      if (bingkai) return
      if (performance.now() - lalu > 100) lalu = performance.now()
      bingkai = requestAnimationFrame(langkah)
    }

    const nomor = (e: PointerEvent) => el.findIndex((h) => h === e.target)
    const turun = (e: PointerEvent) => {
      const i = nomor(e)
      if (i < 0 || e.button !== 0) return
      pegang = { i, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, jauh: false }
      induk.setPointerCapture(e.pointerId)
      bangun()
    }
    const gerak = (e: PointerEvent) => {
      if (pegang?.id === e.pointerId) {
        pegang.x = e.clientX
        pegang.y = e.clientY
        pegang.jauh ||= Math.hypot(e.clientX - pegang.x0, e.clientY - pegang.y0) > 6
      } else if (e.pointerType === "mouse") sentuh = e.clientX - induk.getBoundingClientRect().left
      bangun()
    }
    const lepas = (e: PointerEvent) => {
      if (pegang?.id !== e.pointerId) return
      const em = parseFloat(getComputedStyle(induk).fontSize)
      // Hanya diklik: hurufnya dipetik, dan getarannya merambat ke yang lain.
      if (!pegang.jauh && e.type === "pointerup") huruf[pegang.i].vy = -9 * em
      pegang = null
      bangun()
    }
    const keluar = () => {
      sentuh = null
      bangun()
    }

    induk.addEventListener("pointerdown", turun)
    induk.addEventListener("pointermove", gerak)
    induk.addEventListener("pointerup", lepas)
    induk.addEventListener("pointercancel", lepas)
    induk.addEventListener("pointerleave", keluar)
    return () => {
      cancelAnimationFrame(bingkai)
      induk.removeEventListener("pointerdown", turun)
      induk.removeEventListener("pointermove", gerak)
      induk.removeEventListener("pointerup", lepas)
      induk.removeEventListener("pointercancel", lepas)
      induk.removeEventListener("pointerleave", keluar)
      for (const h of el) h.removeAttribute("style")
    }
  }, [teks])

  return [...teks].map((h, i) => (
    <b
      key={i}
      ref={(el) => {
        daftar.current[i] = el
      }}
    >
      {h}
    </b>
  ))
}
