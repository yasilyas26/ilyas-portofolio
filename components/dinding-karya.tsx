"use client"

import { useEffect, useRef, useState } from "react"
import { GambarBesar, type Diperbesar } from "@/components/gambar-besar"
import { GambarKartu } from "@/components/gambar-kartu"
import { PutarVideo } from "@/components/putar-video"

type Butir = { src: string; video: string; width: number; height: number; nama: string; ket: string }
type Teks = { tutupGambar: string } & React.ComponentProps<typeof PutarVideo>["teks"]

/** Laju jalan sendiri, dalam piksel per detik. */
const LAJU = 26
/** Deret yang lebih pendek dari ini (jumlah lebar dibanding tinggi) tidak cukup selebar layar, jadi diam di tengah. */
const PENDEK = 4
/** Lebar yang harus terisi salinan, dibanding tinggi barisnya. Cukup untuk layar yang sangat lebar. */
const TERISI = 9

/** Satu baris karya yang berjalan ke samping tanpa ujung. Bisa ditarik atau diusap, dan berhenti selama disorot. */
function Baris({ isi, arah, teks, onBesar }: { isi: Butir[]; arah: 1 | -1; teks: Teks; onBesar: (g: Diperbesar) => void }) {
  const wadah = useRef<HTMLDivElement>(null)
  const rel = useRef<HTMLUListElement>(null)
  const ditarik = useRef(false)
  const panjang = isi.reduce((n, k) => n + k.width / k.height, 0)
  const jalan = panjang >= PENDEK
  const salinan = jalan ? 1 + Math.ceil(TERISI / panjang) : 1

  useEffect(() => {
    const el = wadah.current
    const ul = rel.current
    if (!jalan || !el || !ul) return
    const diam = matchMedia("(prefers-reduced-motion: reduce)")
    const acara = new AbortController()
    const opsi = { signal: acara.signal }
    let x = 0
    let laju = 0
    let bingkai = 0
    let lalu = 0
    let terlihat = false
    let tarik: { x: number; y: number; waktu: number } | null = null

    /** Panjang satu putaran, termasuk jarak antarkartunya. */
    const putaran = () => (ul.children[isi.length] as HTMLElement).offsetLeft - (ul.children[0] as HTMLElement).offsetLeft
    const pasang = () => {
      const p = putaran()
      if (p) x = (((x % p) + p) % p) - p
      ul.style.transform = `translate3d(${x}px, 0, 0)`
    }
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000)
      lalu = kini
      if (!tarik) {
        const berhenti = diam.matches || el.matches(":hover, :has(:focus-visible)") || document.querySelector("dialog[open]")
        // Setelah dilepas, lajunya pelan-pelan kembali seperti biasa.
        laju += ((berhenti ? 0 : LAJU * arah) - laju) * (1 - Math.exp(-dt * 4))
        if (Math.abs(laju) > 0.5) {
          x += laju * dt
          pasang()
        }
      }
      bingkai = terlihat ? requestAnimationFrame(langkah) : 0
    }
    const pengamat = new IntersectionObserver(([e]) => {
      terlihat = e.isIntersecting
      if (!terlihat || bingkai) return
      lalu = performance.now()
      bingkai = requestAnimationFrame(langkah)
    })
    pengamat.observe(el)
    pasang()

    el.addEventListener("pointerdown", (e) => {
      ditarik.current = false
      // Bukan dari video yang sedang dibuka besar.
      if (e.button || (e.target as Element).closest("dialog")) return
      tarik = { x: e.clientX, y: e.clientY, waktu: e.timeStamp }
      laju = 0
    }, opsi)
    el.addEventListener("pointermove", (e) => {
      if (!tarik) return
      const jarak = e.clientX - tarik.x
      // Gerakan kecil masih dianggap klik.
      if (!ditarik.current && Math.abs(jarak) < 6) return
      if (!ditarik.current) el.setPointerCapture(e.pointerId)
      ditarik.current = true
      laju = Math.max(-2500, Math.min(2500, jarak / Math.max(0.008, (e.timeStamp - tarik.waktu) / 1000)))
      tarik = { x: e.clientX, y: e.clientY, waktu: e.timeStamp }
      x += jarak
      pasang()
    }, opsi)
    const lepas = () => (tarik = null)
    el.addEventListener("pointerup", lepas, opsi)
    el.addEventListener("pointercancel", lepas, opsi)
    el.addEventListener("pointerleave", lepas, opsi)
    // Tarikan yang berakhir di atas kartu bukan klik.
    el.addEventListener("click", (e) => {
      if (!ditarik.current) return
      ditarik.current = false
      e.preventDefault()
      e.stopPropagation()
    }, { ...opsi, capture: true })
    el.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault()
      x -= e.deltaX
      pasang()
    }, { ...opsi, passive: false })
    // Kartu yang dipilih lewat papan ketik dibawa ke tengah layar.
    el.addEventListener("focusin", (e) => {
      const kartu = (e.target as Element).closest("li")
      if (!kartu || !(e.target as Element).matches(":focus-visible") || (e.target as Element).closest("dialog")) return
      const r = kartu.getBoundingClientRect()
      x += innerWidth / 2 - r.left - r.width / 2
      pasang()
    }, opsi)
    addEventListener("resize", pasang, opsi)

    return () => {
      acara.abort()
      pengamat.disconnect()
      cancelAnimationFrame(bingkai)
      ul.style.transform = ""
    }
  }, [arah, isi.length, jalan])

  return (
    <div ref={wadah} data-blok="" className="dinding-baris" data-diam={jalan ? undefined : ""}>
      <ul ref={rel}>
        {Array.from({ length: salinan }, (_, u) =>
          isi.map((k) => {
            const gambar = <GambarKartu gelap src={k.src} sizes={`${Math.round((42 * k.width) / k.height)}vh`} draggable={false} />
            // Salinan kedua dan seterusnya hanya untuk mata.
            const tabIndex = u ? -1 : undefined
            return (
              <li key={`${u}-${k.src}`} aria-hidden={u ? true : undefined} style={{ aspectRatio: k.width / k.height }}>
                {k.video ? (
                  <PutarVideo video={k.video} sampul={k.src} judul={k.nama} ket={k.ket} teks={teks} tabIndex={tabIndex} className="relative size-full">
                    {gambar}
                  </PutarVideo>
                ) : (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={k.ket ? `${k.nama}, ${k.ket}` : k.nama}
                    tabIndex={tabIndex}
                    onClick={(e) => {
                      const dari = e.currentTarget.querySelector("img")
                      if (dari) onBesar({ ...k, dari })
                    }}
                    className="relative block size-full cursor-zoom-in"
                  >
                    {gambar}
                  </button>
                )}
                <div className="dinding-ket">
                  <h3 className="leading-tight font-bold text-balance">{k.nama}</h3>
                  {k.ket && <p className="mt-0.5 text-sm text-white/80">{k.ket}</p>}
                </div>
              </li>
            )
          }),
        )}
      </ul>
    </div>
  )
}

/** Karya di dua baris selebar layar yang berjalan berlawanan arah. Gayanya di globals.css (.dinding). */
export function DindingKarya({ baris, teks }: { baris: Butir[][]; teks: Teks }) {
  const [besar, setBesar] = useState<Diperbesar | null>(null)
  return (
    <div className="dinding">
      {baris.map((isi, i) => (
        <Baris key={i} isi={isi} arah={i % 2 ? 1 : -1} teks={teks} onBesar={setBesar} />
      ))}
      {besar && <GambarBesar gambar={besar} tutup={teks.tutupGambar} onTutup={() => setBesar(null)} />}
    </div>
  )
}
