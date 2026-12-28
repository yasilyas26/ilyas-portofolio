"use client"

import { Asterisk, BriefcaseBusiness, Heart, House, Menu, Shapes, X } from "lucide-react"
import { Suspense, useEffect, useRef, useState } from "react"
import { TautanBahasa } from "@/components/layout/lang-switch"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { TautanBagian } from "@/components/ui/tautan-bagian"
import { locales, type Locale } from "@/content/site"
import { useTutupLuar } from "@/lib/tutup-luar"

const IKON = { beranda: House, tentang: Asterisk, karya: Shapes, pengalaman: BriefcaseBusiness, kontak: Heart }
export type MenuGrafis = { id: keyof typeof IKON; nama: string }[]

/** Warna stiker menu yang aktif, urut seperti label keahlian di halamannya. */
const WARNA = ["var(--lavender)", "var(--kuning)", "var(--hijau)", "var(--oranye)", "var(--lavender)"]

const gayaStiker = (i: number) =>
  ({ "--stiker": WARNA[i % WARNA.length], "--miring": `${i % 2 ? 2 : -2}deg` }) as React.CSSProperties
const STIKER =
  "rounded-full font-bold transition aria-current:rotate-(--miring) aria-current:bg-(--stiker) aria-current:text-[#17141f] motion-reduce:transition-none"

/**
 * Menu navbar Graphic Designer di atas pil gelap seperti pita film. Bagian yang sedang dilihat jadi stiker berwarna.
 * Di HP dan tablet tegak jadi satu tombol. Di HP isinya juga bahasa, tema, dan ajakan, yang di tablet sudah ada di navbar.
 */
export function MenuGrafis({
  menu,
  label,
  tema,
  ajakan,
  lang,
}: {
  menu: MenuGrafis
  label: string
  tema: string
  ajakan: string
  lang: Locale
}) {
  const laci = useRef<HTMLDetailsElement>(null)
  useTutupLuar(laci)
  const [aktif, setAktif] = useState<string>("beranda")
  const daftarId = menu.map((m) => m.id).join()

  useEffect(() => {
    // Yang aktif adalah bagian terakhir yang sudah melewati tengah layar. Bagiannya dicari tiap kali,
    // karena isi halaman bisa datang setelah navbar.
    const periksa = () => {
      const lewat = daftarId.split(",").filter((id) => {
        const bagian = document.getElementById(id)
        return bagian && bagian.getBoundingClientRect().top <= innerHeight / 2
      })
      setAktif(lewat.at(-1) ?? "beranda")
    }
    addEventListener("scroll", periksa, { passive: true })
    // Juga saat dibuka langsung di tengah halaman (/karya), yang gulirnya bisa terjadi sebelum ini terpasang.
    const pengamat = new ResizeObserver(periksa)
    pengamat.observe(document.body)
    return () => {
      removeEventListener("scroll", periksa)
      pengamat.disconnect()
    }
  }, [daftarId])

  const tautan = (id: keyof typeof IKON) => ({
    bagian: id === "beranda" ? undefined : id,
    lang,
    "aria-current": id === aktif ? ("true" as const) : undefined,
  })

  return (
    <>
      <nav aria-label={label} className="rounded-full border-2 border-white/15 bg-(--film) p-1 text-[#f4f2ed] max-lg:hidden pointer-coarse:p-0">
        <ul className="flex items-center gap-1">
          {menu.map(({ id, nama }, i) => (
            <li key={id}>
              <TautanBagian {...tautan(id)} style={gayaStiker(i)} className={`flex h-9 items-center px-4.5 text-sm hover:bg-white/15 pointer-coarse:h-11 ${STIKER}`}>
                {nama}
              </TautanBagian>
            </li>
          ))}
        </ul>
      </nav>

      <details ref={laci} className="group relative md:order-last lg:hidden">
        <summary
          aria-label={label}
          className="grid size-12 cursor-pointer list-none place-items-center rounded-full border-2 border-white/15 bg-(--film) text-[#f4f2ed] [&::-webkit-details-marker]:hidden"
        >
          <Menu aria-hidden className="size-5 group-open:hidden" />
          <X aria-hidden className="hidden size-5 group-open:block" />
        </summary>
        <div
          onClick={(e) => (e.target as Element).closest("a") && laci.current?.removeAttribute("open")}
          className="absolute top-full right-0 mt-2 max-h-[calc(100dvh-5.5rem)] w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-[1.75rem] border-2 border-white/15 bg-(--film) p-3 text-[#f4f2ed] shadow-2xl shadow-black/40">
          <nav aria-label={label}>
            <ul className="space-y-1">
              {menu.map(({ id, nama }, i) => {
                const Ikon = IKON[id]
                return (
                  <li key={id}>
                    <TautanBagian {...tautan(id)} style={gayaStiker(i)} className={`flex h-12 items-center gap-3 px-4 text-lg tracking-tight active:bg-white/15 ${STIKER}`}>
                      <Ikon aria-hidden className="size-5" />
                      {nama}
                    </TautanBagian>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div data-digulir="" className="mt-3 flex items-center gap-1 border-t border-white/15 pt-3 md:hidden">
            <Suspense>
              {locales.map((kode) => (
                <TautanBahasa key={kode} kode={kode} lang={lang} className="flex h-11 items-center gap-2 rounded-full px-3 text-sm font-bold aria-current:bg-white/15" />
              ))}
            </Suspense>
            <span className="ml-auto [&_button]:size-11 [&_button]:text-inherit">
              <ThemeToggle label={tema} />
            </span>
          </div>
          <TautanBagian bagian="kontak" lang={lang} className="mt-3 flex h-12 items-center justify-center rounded-full bg-(--lavender) font-bold text-[#17141f] md:hidden">
            {ajakan}
          </TautanBagian>
        </div>
      </details>
    </>
  )
}
