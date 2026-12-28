"use client"

import { useEffect, useRef } from "react"
import { KursorNama } from "@/components/stiker"

type Titik = { x: number; y: number }

/** Lama tiap gerakan (milidetik): menuju pojok bloknya, mengeklik, lalu menarik kotaknya. */
const LAMA = { tuju: 260, klik: 110, tarik: 300 }

const halus = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const jepit = (n: number, min: number, maks: number) => Math.max(min, Math.min(maks, n))

/**
 * Kursor bernama yang ikut turun saat halaman digulir. Tiap elemen [data-blok] disembunyikan dulu, lalu
 * kursornya mengeklik pojoknya, menarik kotak seleksi, dan elemennya muncul, satu per satu.
 * Tanpa JavaScript atau dengan gerakan dikurangi, semuanya langsung tampil. Gayanya di globals.css (.pemandu).
 */
export function KursorPemandu({ nama }: { nama: string }) {
  const kursor = useRef<HTMLDivElement>(null)
  const kotak = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const k = kursor.current
    const b = kotak.current
    if (!k || !b || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const awal = document.querySelector<HTMLElement>("[data-kursor-awal]")
    // Yang sudah terlihat saat halaman dibuka tidak disembunyikan, supaya tidak berkedip.
    let sisa = [...document.querySelectorAll<HTMLElement>("[data-blok]")].filter(
      (el) => el.dataset.blok !== "tampil" && el.getBoundingClientRect().top > innerHeight * 0.92,
    )
    for (const el of sisa) el.dataset.blok = "tunggu"
    document.documentElement.dataset.pemandu = ""

    const pos: Titik = { x: innerWidth / 2, y: innerHeight / 2 }
    let kerja: { el: HTMLElement; tahap: keyof typeof LAMA; mulai: number; dari: Titik } | null = null
    let terakhir: HTMLElement | null = null
    let bingkai = 0
    let pertama = true

    const tampilkan = (el: HTMLElement) => {
      el.dataset.blok = "tampil"
      sisa = sisa.filter((s) => s !== el)
      if (kerja?.el === el) {
        kerja = null
        b.removeAttribute("data-aktif")
      }
    }

    /** Bagian elemen yang ada di layar, di bawah navbar. */
    const batas = (el: HTMLElement) => {
      const r = el.getBoundingClientRect()
      return {
        kiri: jepit(r.left, 6, innerWidth - 6),
        kanan: jepit(r.right, 6, innerWidth - 6),
        atas: jepit(r.top, 70, innerHeight - 6),
        bawah: jepit(r.bottom, 70, innerHeight - 6),
      }
    }

    /** Tempat kursor saat tidak bekerja: di judul hero, atau di pojok blok terakhirnya. */
    const istirahat = (): Titik => {
      const r = awal?.getBoundingClientRect()
      if (r && r.top > 64 && r.top < innerHeight) return { x: r.left, y: r.top }
      const s = terakhir && batas(terakhir)
      return {
        x: jepit(s ? s.kanan - 12 : innerWidth, 12, innerWidth - 110),
        y: jepit(s ? s.bawah - 12 : innerHeight / 2, 90, innerHeight - 80),
      }
    }

    const langkah = (kini: number) => {
      bingkai = 0
      // Yang sudah terlewat ke atas, misalnya karena loncat lewat menu, langsung tampil.
      for (const el of sisa) if (el.getBoundingClientRect().bottom < 64) tampilkan(el)
      const antre = sisa.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.92)

      if (!kerja && antre.length) kerja = { el: antre[0], tahap: "tuju", mulai: kini, dari: { ...pos } }

      let bergerak = true
      if (kerja) {
        const r = batas(kerja.el)
        // Makin panjang antreannya, makin cepat kerjanya.
        const cepat = Math.min(2.5, 1 + Math.max(0, antre.length - 1) * 0.15)
        const t = jepit(((kini - kerja.mulai) * cepat) / LAMA[kerja.tahap], 0, 1)
        const p = halus(t)
        if (kerja.tahap === "tuju") {
          pos.x = kerja.dari.x + (r.kiri - kerja.dari.x) * p
          pos.y = kerja.dari.y + (r.atas - kerja.dari.y) * p
        } else {
          const tarik = kerja.tahap === "tarik" ? p : 0
          pos.x = r.kiri + (r.kanan - r.kiri) * tarik
          pos.y = r.atas + (r.bawah - r.atas) * tarik
          b.dataset.aktif = ""
          b.style.transform = `translate(${r.kiri}px, ${r.atas}px)`
          b.style.width = `${pos.x - r.kiri}px`
          b.style.height = `${pos.y - r.atas}px`
        }
        k.toggleAttribute("data-klik", kerja.tahap === "klik")
        if (t === 1) {
          if (kerja.tahap === "tarik") {
            terakhir = kerja.el
            tampilkan(kerja.el)
          } else kerja = { ...kerja, tahap: kerja.tahap === "tuju" ? "klik" : "tarik", mulai: kini }
        }
      } else {
        const tuju = istirahat()
        const laju = pertama ? 1 : 0.16
        pos.x += (tuju.x - pos.x) * laju
        pos.y += (tuju.y - pos.y) * laju
        pertama = false
        bergerak = Math.hypot(tuju.x - pos.x, tuju.y - pos.y) > 0.3
      }

      k.style.transform = `translate(${pos.x}px, ${pos.y}px)`
      k.toggleAttribute("data-diam", !bergerak)
      // Berhenti menggambar kalau sudah diam. Gulir berikutnya membangunkannya lagi.
      if (bergerak) bangun()
    }
    const bangun = () => {
      bingkai ||= requestAnimationFrame(langkah)
    }

    // Papan ketik tidak perlu menunggu kursornya.
    const fokus = (e: FocusEvent) => {
      for (let el = (e.target as Element).closest<HTMLElement>('[data-blok="tunggu"]'); el; el = el.parentElement?.closest<HTMLElement>('[data-blok="tunggu"]') ?? null)
        tampilkan(el)
    }

    addEventListener("scroll", bangun, { passive: true })
    addEventListener("resize", bangun)
    document.addEventListener("focusin", fokus)
    bangun()
    return () => {
      cancelAnimationFrame(bingkai)
      removeEventListener("scroll", bangun)
      removeEventListener("resize", bangun)
      document.removeEventListener("focusin", fokus)
      delete document.documentElement.dataset.pemandu
      b.removeAttribute("data-aktif")
      // Efek ini bisa berjalan lagi, jadi yang belum tampil dikembalikan ke keadaan awal.
      for (const el of sisa) el.dataset.blok = ""
    }
  }, [])

  return (
    <div aria-hidden className="pemandu">
      <div ref={kotak} className="seleksi pemandu-kotak">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div ref={kursor} className="pemandu-kursor">
        <KursorNama nama={nama} />
      </div>
    </div>
  )
}
