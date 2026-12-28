"use client"

import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Fragment, useEffect, useRef, useState } from "react"
import { LogoProyek } from "@/components/logo-proyek"
import type { Proyek } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { alamatProyek } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** Pameran proyek: satu gambar menghadap depan, tetangganya miring di kiri dan kanan, dengan nama dan titik
    bernomor di bawahnya. Bisa diganti lewat titik, tarikan, atau klik gambar di samping, dan berganti sendiri tiap beberapa detik (.pameran-waktu di globals.css). */
export function Pameran({
  daftar,
  lang,
}: {
  daftar: Pick<Proyek, "id" | "nama" | "gambar" | "logo" | "peran">[]
  lang: Locale
}) {
  const t = dictionaries[lang]
  const bagian = useRef<HTMLElement>(null)
  const kartu = useRef<HTMLDivElement>(null)
  /** Titik awal tarikan, dan jaraknya dalam satuan kartu. */
  const tarik = useRef<{ x: number; jarak: number } | null>(null)
  const habisDitarik = useRef(false)
  // Terus bertambah (atau berkurang), supaya gambar selalu masuk dari kanan walau daftarnya berulang.
  const [posisi, setPosisi] = useState(0)
  // Hanya perpindahan dari pengunjung yang dibacakan pembaca layar.
  const [manual, setManual] = useState(false)
  const [terlihat, setTerlihat] = useState(false)
  const n = daftar.length
  const nomor = (p: number) => ((p % n) + n) % n
  const ke = nomor(posisi)

  useEffect(() => {
    const el = bagian.current
    if (!el) return
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.4 })
    pengamat.observe(el)
    return () => pengamat.disconnect()
  }, [])

  const pindah = (langkah: number, olehPengunjung = true) => {
    if (n < 2) return
    setManual(olehPengunjung)
    setPosisi((p) => p + langkah)
  }

  const lepas = () => {
    const jarak = tarik.current?.jarak ?? 0
    tarik.current = null
    kartu.current?.removeAttribute("data-tarik")
    kartu.current?.style.removeProperty("--tarik")
    if (Math.abs(jarak) > 0.12) pindah(-Math.sign(jarak) * Math.max(1, Math.round(Math.abs(jarak))))
  }

  // Yang di ujung tidak terlihat, menunggu giliran masuk.
  const urutan = n > 1 ? [-3, -2, -1, 0, 1, 2, 3] : [0]

  return (
    <section
      ref={bagian}
      aria-label={t.pameran}
      data-jeda={terlihat ? undefined : ""}
      // Lebarnya dibatasi tinggi layar, supaya gambar dan titiknya terlihat sekaligus.
      className="pameran mx-auto w-full max-w-[max(20rem,175svh)]"
    >
      <div
        ref={kartu}
        className="pameran-isi pameran-kartu"
        onPointerDown={(e) => {
          habisDitarik.current = false
          if (n > 1 && e.button === 0) tarik.current = { x: e.clientX, jarak: 0 }
        }}
        onPointerMove={(e) => {
          if (!tarik.current) return
          const piksel = e.clientX - tarik.current.x
          if (!habisDitarik.current && Math.abs(piksel) < 6) return
          habisDitarik.current = true
          // Satu kartu kira-kira setengah lebar pamerannya.
          tarik.current.jarak = Math.max(-2, Math.min(2, piksel / (e.currentTarget.clientWidth / 2)))
          e.currentTarget.dataset.tarik = ""
          e.currentTarget.style.setProperty("--tarik", String(tarik.current.jarak))
        }}
        onPointerUp={lepas}
        onPointerCancel={lepas}
        onPointerLeave={lepas}
      >
        {urutan.map((u) => {
          const p = daftar[nomor(posisi + u)]
          return (
            // Titik dan tombol "Lihat detail" sudah mewakili gambar untuk papan ketik dan pembaca layar.
            <Link
              key={posisi + u}
              href={alamatProyek(lang, p.id)}
              aria-hidden
              tabIndex={-1}
              draggable={false}
              onClick={(e) => {
                // Habis ditarik bukan klik. Gambar di samping maju dulu ke tengah.
                if (habisDitarik.current || (u !== 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey)) e.preventDefault()
                if (!habisDitarik.current && u !== 0) pindah(u)
              }}
              style={{ "--u": u, zIndex: 5 - Math.abs(u) } as React.CSSProperties}
              className="overflow-hidden rounded-2xl border bg-muted"
            >
              <Image
                src={p.gambar}
                alt=""
                fill
                draggable={false}
                loading={Math.abs(u) < 2 ? "eager" : "lazy"}
                sizes="(min-width: 1152px) 740px, 80vw"
                className="object-cover object-top"
              />
            </Link>
          )
        })}
      </div>

      {/* Nama di kiri, titik di tengah, tombol di kanan. Di HP dan tablet tegak titiknya turun ke baris sendiri, dan tombolnya tinggal panah. */}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 md:mt-6 lg:grid-cols-[1fr_auto_1fr]">
        {/* Semua nama ditumpuk, supaya tingginya tetap saat proyeknya berganti. */}
        <div className="pameran-isi grid min-w-0 items-center">
          {daftar.map((p, i) => (
            <div
              key={p.id}
              className={cn(
                "col-start-1 row-start-1 flex min-w-0 items-center gap-3 transition-[opacity,translate,visibility] duration-500 motion-reduce:transition-none",
                i !== ke && "invisible translate-y-3 opacity-0 duration-200",
              )}
            >
              <LogoProyek proyek={p} className="size-11 sm:size-12" />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{p.nama}</h2>
                {p.peran[lang] && (
                  <p className="text-sm text-muted-foreground">
                    <span className="max-lg:hidden">{t.peran}: </span>
                    <span className="lg:text-foreground">{p.peran[lang]}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        {n > 1 && (
          <div className="flex items-center justify-center max-lg:order-1 max-lg:col-span-2">
            {daftar.map((p, i) => (
              <Fragment key={p.id}>
                {i > 0 && <span aria-hidden className="h-px w-8 bg-muted-foreground/40" />}
                <button
                  type="button"
                  aria-label={p.nama}
                  aria-current={i === ke || undefined}
                  onClick={() => pindah(i - ke)}
                  className="group/titik -m-1.5 grid size-11 cursor-pointer place-items-center"
                >
                  <span
                    className={cn(
                      "relative grid place-items-center rounded-full text-sm font-bold transition-[width,height,background-color] duration-300 motion-reduce:transition-none",
                      i === ke
                        ? "size-8 bg-foreground text-background"
                        : "size-3 bg-muted-foreground group-hover/titik:bg-foreground",
                    )}
                  >
                    {i === ke && (
                      <>
                        {i + 1}
                        <svg aria-hidden viewBox="0 0 40 40" className="absolute -inset-1 -rotate-90">
                          <circle
                            cx="20"
                            cy="20"
                            r="18.75"
                            pathLength="1"
                            className="pameran-waktu fill-none stroke-primary stroke-2"
                            onAnimationIteration={() => pindah(1, false)}
                          />
                        </svg>
                      </>
                    )}
                  </span>
                </button>
              </Fragment>
            ))}
          </div>
        )}
        <Link
          prefetch
          href={alamatProyek(lang, daftar[ke].id)}
          className="pameran-isi inline-flex items-center justify-center gap-2 justify-self-end rounded-full bg-primary text-sm max-sm:size-11 sm:px-5 sm:py-3 font-bold whitespace-nowrap text-primary-foreground transition-opacity hover:opacity-90 lg:col-start-3"
        >
          <span className="max-sm:sr-only">{t.lihatDetail}</span>
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>

      <p aria-live="polite" className="sr-only">
        {manual ? daftar[ke].nama : ""}
      </p>
    </section>
  )
}
