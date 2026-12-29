"use client"

import { useEffect, useRef } from "react"
import { KursorNama } from "@/components/stiker"

type Titik = { x: number; y: number }

/** Lama tiap gerakan (milidetik): menuju pojok bloknya, mengeklik, lalu menarik kotaknya. */
const LAMA = { tuju: 260, klik: 110, tarik: 300 }

/** Jarak mouse yang membuat kursornya kabur (piksel), dihitung dari tengah kursor dan namanya. */
const DEKAT = 120

const acak = (min: number, maks: number) => min + Math.random() * (maks - min)
const jarak = (a: Titik, b: Titik) => Math.hypot(a.x - b.x, a.y - b.y)
/** Cepat berangkat, pelan saat hampir sampai, seperti tangan yang mengarahkan mouse. */
const tangan = (t: number) => 1 - (1 - t ** 1.6) ** 2.6
const halus = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const jepit = (n: number, min: number, maks: number) => Math.max(min, Math.min(maks, n))

/**
 * Kursor bernama yang ikut turun saat halaman digulir. Tiap elemen [data-blok] disembunyikan dulu, lalu
 * kursornya mengeklik pojoknya, menarik kotak seleksi, dan elemennya muncul, satu per satu.
 * Kalau tidak ada yang dikerjakan, ia berkeliling sendiri, kadang diam, kadang mengetik sapaan, dan kabur kalau didekati mouse.
 * Di halaman tanpa [data-blok], seperti UI/UX, ia hanya berkeliling.
 * Tanpa JavaScript atau dengan gerakan dikurangi, semuanya langsung tampil. Gayanya di globals.css (.pemandu).
 */
export function KursorPemandu({ nama, obrolan }: { nama: string; obrolan: { kosong: string; sapaan: string[] } }) {
  const kursor = useRef<HTMLDivElement>(null)
  const kotak = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const k = kursor.current
    const b = kotak.current
    const label = k?.querySelector<HTMLElement>(".kursor-label")
    if (!k || !b || !label || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const awal = document.querySelector<HTMLElement>("[data-kursor-awal]")
    // Yang sudah terlihat saat halaman dibuka tidak disembunyikan, supaya tidak berkedip.
    let sisa = [...document.querySelectorAll<HTMLElement>("[data-blok]")].filter(
      (el) => el.dataset.blok !== "tampil" && el.getBoundingClientRect().top > innerHeight * 0.92,
    )
    for (const el of sisa) el.dataset.blok = "tunggu"
    document.documentElement.dataset.pemandu = ""

    // Tanpa judul yang ditempeli, seperti di halaman UI/UX, mulainya di samping supaya tidak menutupi foto.
    const pos: Titik = { x: innerWidth * 0.8, y: innerHeight * 0.3 }
    let kerja: { el: HTMLElement; tahap: keyof typeof LAMA; mulai: number; dari: Titik } | null = null
    let bingkai = 0
    /** Perjalanan santai atau kabur, lewat lengkungan. */
    let jalan: { dari: Titik; ke: Titik; lengkung: Titik; mulai: number; lama: number; kabur: boolean } | null = null
    /** Kecepatan (piksel per detik). Terbawa saat arahnya berganti, jadi beloknya tidak patah. */
    const laju: Titik = { x: 0, y: 0 }
    let lalu = 0
    let mouse: Titik | null = null
    /** Sebelum pertama kali berkeliling, kursornya menempel di judul hero. */
    let menempel = true
    let jeda = 0
    let ketik = 0
    let giliran = 0
    let terakhir = ""
    let hitung = 0
    /** Sapaan yang akan diketik begitu sampai. */
    let niat = ""
    /** Lebar tempat untuk kursor dan labelnya, supaya tidak terpotong tepi layar. */
    let lebar = 110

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

    const diLayar = (p: Titik): Titik => ({
      x: jepit(p.x, 12, Math.max(12, innerWidth - lebar)),
      y: jepit(p.y, 84, Math.max(84, innerHeight - 80)),
    })
    const tengah = (p: Titik): Titik => ({ x: p.x + 40, y: p.y + 28 })
    const dekatMouse = () => !!mouse && jarak(tengah(pos), mouse) < DEKAT

    const pergi = (ke: Titik, kabur: boolean) => {
      const j = jarak(pos, ke)
      const l = (Math.random() < 0.5 ? -1 : 1) * (kabur ? acak(0.05, 0.15) : acak(0.12, 0.34))
      jalan = {
        dari: { ...pos },
        ke,
        lengkung: { x: (pos.x + ke.x) / 2 - (ke.y - pos.y) * l, y: (pos.y + ke.y) / 2 + (ke.x - pos.x) * l },
        mulai: performance.now(),
        lama: kabur ? 260 : (420 + j * 1.7) * acak(0.85, 1.25),
        kabur,
      }
      menempel = false
      clearTimeout(jeda)
      bangun()
    }

    /** Pilih dari beberapa tempat acak: yang jauh dari mouse, dan kalau bisa tidak menutupi tulisan atau tombol. */
    const berkeliling = (dekat = 140, jauhnya = 420) => {
      let terbaik = { ke: pos, nilai: -Infinity }
      for (let i = 0; i < 8; i++) {
        const sudut = acak(0, Math.PI * 2)
        const jauh = acak(dekat, jauhnya)
        const ke = diLayar({ x: pos.x + Math.cos(sudut) * jauh, y: pos.y + Math.sin(sudut) * jauh })
        const c = tengah(ke)
        let nilai = Math.random() + Math.min(1, jarak(pos, ke) / dekat)
        if (document.elementFromPoint(c.x, c.y)?.closest("a, button, p, h1, h2, h3, li, textarea")) nilai -= 1
        if (mouse && jarak(c, mouse) < DEKAT * 1.6) nilai -= 3
        if (nilai > terbaik.nilai) terbaik = { ke, nilai }
      }
      pergi(terbaik.ke, false)
    }

    /** Lari ke tempat yang paling jauh dari mouse tanpa melewatinya. Dari pojok pun selalu ada jalan keluar. */
    const kabur = () => {
      // Yang sedang kabur dibiarkan sampai hampir tiba, lalu boleh kabur lagi.
      if (!mouse || kerja || (jalan?.kabur && performance.now() - jalan.mulai < jalan.lama)) return
      let terbaik = { ke: pos, nilai: -Infinity }
      for (let i = 0; i < 16; i++) {
        const sudut = (i / 16) * Math.PI * 2
        const ke = diLayar({ x: pos.x + Math.cos(sudut) * 260, y: pos.y + Math.sin(sudut) * 260 })
        const separuh = { x: (pos.x + ke.x) / 2, y: (pos.y + ke.y) / 2 }
        const nilai = jarak(tengah(ke), mouse) + jarak(tengah(separuh), mouse) * 0.5 + acak(0, 50)
        if (nilai > terbaik.nilai) terbaik = { ke, nilai }
      }
      pergi(terbaik.ke, true)
    }

    const berhentiNgetik = () => {
      clearTimeout(ketik)
      niat = ""
      lebar = 110
      if (!k.hasAttribute("data-ngetik")) return
      k.removeAttribute("data-ngetik")
      label.textContent = nama
    }

    const ngetik = () => {
      const teks = niat
      niat = ""
      k.dataset.ngetik = "kosong"
      label.textContent = obrolan.kosong
      let n = 0
      const huruf = () => {
        if (n < teks.length) {
          k.dataset.ngetik = "isi"
          label.textContent = teks.slice(0, ++n)
          ketik = window.setTimeout(huruf, n === teks.length ? 2600 : acak(45, 130))
        } else {
          berhentiNgetik()
          santai(acak(700, 1800))
        }
      }
      ketik = window.setTimeout(huruf, 900)
    }

    /** Dua sapaan pertama berurutan, sisanya acak tanpa mengulang yang baru saja diketik. */
    const sapaanBerikut = () => {
      const { sapaan } = obrolan
      const pilihan = sapaan.slice(2).filter((s) => s !== terakhir)
      terakhir = giliran < 2 || !pilihan.length ? sapaan[giliran % sapaan.length] : pilihan[Math.floor(Math.random() * pilihan.length)]
      giliran++
      return terakhir
    }

    /** Diam sebentar, lalu berkeliling lagi. Tiap beberapa kali jalan, mengetik sapaan. */
    const santai = (ms: number, geser = false) => {
      clearTimeout(jeda)
      jeda = window.setTimeout(() => {
        if (kerja || jalan || k.hasAttribute("data-ngetik")) return
        // Di balik laci atau gambar besar tidak ada yang melihatnya.
        if (document.querySelector("dialog[open]")) return santai(1500)
        // Kadang cuma membetulkan posisinya sedikit.
        if (geser) return berkeliling(18, 60)
        if (hitung-- <= 0) {
          hitung = Math.round(acak(2, 4))
          niat = sapaanBerikut()
          lebar = Math.min(innerWidth - 12, 80 + niat.length * 9.5)
        }
        berkeliling()
      }, ms)
    }

    const langkah = (kini: number) => {
      bingkai = 0
      const dt = jepit((kini - lalu) / 1000, 0.001, 0.034)
      lalu = kini
      // Yang sudah terlewat ke atas, misalnya karena loncat lewat menu, langsung tampil.
      for (const el of sisa) if (el.getBoundingClientRect().bottom < 64) tampilkan(el)
      const antre = sisa.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.92)

      if (!kerja && antre.length) {
        kerja = { el: antre[0], tahap: "tuju", mulai: kini, dari: { ...pos } }
        jalan = null
        menempel = false
        clearTimeout(jeda)
        berhentiNgetik()
      }

      let bergerak = true
      if (kerja) {
        const r = batas(kerja.el)
        laju.x = laju.y = 0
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
            tampilkan(kerja.el)
            santai(acak(700, 1600))
          } else kerja = { ...kerja, tahap: kerja.tahap === "tuju" ? "klik" : "tarik", mulai: kini }
        }
      } else if (jalan) {
        const { dari, lengkung, ke } = jalan
        const t = jepit((kini - jalan.mulai) / jalan.lama, 0, 1)
        const p = tangan(t)
        // Kursornya ditarik pegas ke titik yang berjalan di lengkungan, bukan menempel di titik itu.
        const kencang = jalan.kabur ? 20 : 11
        const redam = Math.exp(-kencang * dt)
        for (const s of ["x", "y"] as const) {
          const titik = (1 - p) ** 2 * dari[s] + 2 * (1 - p) * p * lengkung[s] + p ** 2 * ke[s]
          const selisih = pos[s] - titik
          const dorong = (laju[s] + kencang * selisih) * dt
          laju[s] = (laju[s] - kencang * dorong) * redam
          pos[s] = titik + (selisih + dorong) * redam
        }
        if (t === 1 && jarak(pos, ke) < 0.5 && Math.hypot(laju.x, laju.y) < 8) {
          jalan = null
          if (dekatMouse()) kabur()
          else if (niat) ngetik()
          else if (!k.hasAttribute("data-ngetik")) {
            const geser = Math.random() < 0.3
            santai(geser ? acak(120, 450) : acak(900, 3200), geser)
          }
        } else if (dekatMouse()) kabur()
      } else {
        const r = menempel && awal?.getBoundingClientRect()
        // Setelah ukuran layar berubah, kursornya ditarik masuk lagi.
        Object.assign(pos, r && r.top > 64 && r.top < innerHeight ? { x: r.left, y: r.top } : diLayar(pos))
        laju.x = laju.y = 0
        bergerak = false
      }

      k.style.transform = `translate(${pos.x}px, ${pos.y}px)`
      // Berhenti menggambar kalau sudah diam. Gulir, mouse, atau perjalanan berikutnya membangunkannya lagi.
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

    const dekati = (e: PointerEvent) => {
      mouse = { x: e.clientX, y: e.clientY }
      if (dekatMouse()) kabur()
      // Jari tidak menetap di layar seperti mouse.
      if (e.pointerType !== "mouse") mouse = null
    }
    const pergiMouse = () => {
      mouse = null
    }

    addEventListener("pointermove", dekati, { passive: true })
    addEventListener("pointerdown", dekati, { passive: true })
    document.documentElement.addEventListener("pointerleave", pergiMouse)
    addEventListener("scroll", bangun, { passive: true })
    addEventListener("resize", bangun)
    document.addEventListener("focusin", fokus)
    bangun()
    santai(1800)
    return () => {
      cancelAnimationFrame(bingkai)
      clearTimeout(jeda)
      berhentiNgetik()
      removeEventListener("pointermove", dekati)
      removeEventListener("pointerdown", dekati)
      document.documentElement.removeEventListener("pointerleave", pergiMouse)
      removeEventListener("scroll", bangun)
      removeEventListener("resize", bangun)
      document.removeEventListener("focusin", fokus)
      delete document.documentElement.dataset.pemandu
      b.removeAttribute("data-aktif")
      // Efek ini bisa berjalan lagi, jadi yang belum tampil dikembalikan ke keadaan awal.
      for (const el of sisa) el.dataset.blok = ""
    }
  }, [nama, obrolan])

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
