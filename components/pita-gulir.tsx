"use client"

import { useEffect, useRef } from "react"

/** Kecepatan mundur saat digulir, dibanding jalan biasanya: paling pelan, paling cepat, dan pengaruh kecepatan gulirnya. */
const MUNDUR = { min: 3, maks: 16, kali: 0.006 }
/** Dianggap berhenti menggulir setelah sekian milidetik. */
const JEDA = 140
/** Jauh dari awal animasinya, supaya jalan mundurnya tidak pernah habis. */
const MULAI = 60_000 * 10_000

/** Wadah pita: selama halaman digulir pitanya tertahan lalu berbalik arah, dan kembali biasa setelah berhenti. */
export function PitaGulir(props: React.ComponentProps<"section">) {
  const wadah = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = wadah.current
    if (!el) return
    let terlihat = false
    let bingkai = 0
    let lalu = 0
    let gulir = 0
    let terakhir = 0
    let cepat = 0
    let laju = 1

    const pasang = () => {
      for (const a of el.getAnimations({ subtree: true })) {
        if (!(a instanceof CSSAnimation) || a.animationName !== "pita-jalan") continue
        if (Number(a.currentTime) < MULAI / 2) a.currentTime = Number(a.currentTime) + MULAI
        a.playbackRate = laju
      }
    }
    // Hanya berjalan selama digulir dan sampai lajunya kembali biasa.
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (kini - lalu) / 1000))
      lalu = kini
      if (scrollY !== gulir) {
        terakhir = kini
        cepat = Math.abs(scrollY - gulir) / dt
        gulir = scrollY
      }
      const digulir = kini - terakhir < JEDA
      const tuju = digulir ? -Math.min(MUNDUR.maks, MUNDUR.min + cepat * MUNDUR.kali) : 1
      laju += (tuju - laju) * (1 - Math.exp(-dt * 7))
      const usai = !terlihat || (!digulir && Math.abs(laju - 1) < 0.02)
      if (usai) laju = 1
      pasang()
      bingkai = usai ? 0 : requestAnimationFrame(langkah)
    }
    const mulai = () => {
      if (bingkai || !terlihat) return
      lalu = terakhir = performance.now()
      bingkai = requestAnimationFrame(langkah)
    }
    const pengamat = new IntersectionObserver(([e]) => {
      terlihat = e.isIntersecting
      gulir = scrollY
    })
    pengamat.observe(el)
    addEventListener("scroll", mulai, { passive: true })
    return () => {
      pengamat.disconnect()
      removeEventListener("scroll", mulai)
      cancelAnimationFrame(bingkai)
    }
  }, [])

  return <section ref={wadah} {...props} />
}
