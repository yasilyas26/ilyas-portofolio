"use client"

import { useEffect } from "react"

/**
 * Bagian yang jauh dari layar tidak digambar dan animasinya berhenti (content-visibility di globals.css).
 * Tingginya dicatat dulu supaya halaman tidak loncat. Yang masih menunggu kursor pemandu dibiarkan,
 * karena posisinya masih diukur. Teksnya tetap bisa dicari dan difokus.
 */
export function HematLayar() {
  useEffect(() => {
    const jauhkan = (el: HTMLElement) => {
      el.style.setProperty("--tinggi", `${el.getBoundingClientRect().height}px`)
      el.dataset.jauh = ""
    }
    const dekatkan = (el: HTMLElement) => delete el.dataset.jauh

    const bagian = [...document.querySelectorAll<HTMLElement>("#konten section")]
    const pengamat = new IntersectionObserver(
      (daftar) => {
        for (const { target, isIntersecting } of daftar) {
          const el = target as HTMLElement
          if (isIntersecting) dekatkan(el)
          else if (!el.matches('[data-blok="tunggu"]') && !el.querySelector('[data-blok="tunggu"]')) jauhkan(el)
        }
      },
      { rootMargin: "40% 0px" },
    )
    for (const el of bagian) pengamat.observe(el)

    // Lebar layar berubah berarti tingginya juga berubah.
    const ukurUlang = () => {
      const jauh = bagian.filter((el) => "jauh" in el.dataset)
      jauh.forEach(dekatkan)
      jauh.forEach(jauhkan)
    }
    addEventListener("resize", ukurUlang)
    return () => {
      pengamat.disconnect()
      removeEventListener("resize", ukurUlang)
      bagian.forEach(dekatkan)
    }
  }, [])

  return null
}
