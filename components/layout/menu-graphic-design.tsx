"use client"

import { Asterisk, BriefcaseBusiness, Heart, House, Menu, Shapes, X } from "lucide-react"
import { Suspense, useEffect, useState } from "react"
import { TautanBahasa } from "@/components/layout/lang-switch"
import { IkonTema, TemaSejajar } from "@/components/layout/theme-toggle"
import { TautanBagian } from "@/components/ui/tautan-bagian"
import { locales, type Locale } from "@/content/site"
import { useLaci } from "@/lib/laci"

const IKON = { beranda: House, tentang: Asterisk, karya: Shapes, pengalaman: BriefcaseBusiness, kontak: Heart }
export type MenuGrafis = { id: keyof typeof IKON; nama: string }[]

/** Warna stiker menu yang aktif, urut seperti label keahlian di halamannya. */
const WARNA = ["var(--lavender)", "var(--kuning)", "var(--hijau)", "var(--oranye)", "var(--lavender)"]

const gayaStiker = (i: number) =>
  ({ "--stiker": WARNA[i % WARNA.length], "--miring": `${i % 2 ? 2 : -2}deg` }) as React.CSSProperties
const STIKER =
  "rounded-full font-bold transition aria-current:rotate-(--miring) aria-current:bg-(--stiker) aria-current:text-[#17141f] motion-reduce:transition-none"

const TOMBOL = "grid size-12 cursor-pointer place-items-center rounded-full border-2 border-white/15 bg-(--film) text-[#f4f2ed]"

/**
 * Menu navbar Graphic Designer di atas pil gelap seperti pita film. Bagian yang sedang dilihat jadi stiker berwarna.
 * Di HP dan tablet tegak jadi satu tombol yang membuka laci dari kanan, berisi menu, bahasa, tema, dan ajakan.
 */
export function MenuGrafis({
  menu,
  label,
  tutupMenu,
  tema,
  ajakan,
  lang,
}: {
  menu: MenuGrafis
  label: string
  tutupMenu: string
  tema: string
  ajakan: string
  lang: Locale
}) {
  const { buka, tutup, laci } = useLaci("64rem")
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

      <div className="md:order-last lg:hidden">
        <button type="button" aria-label={label} aria-haspopup="dialog" onClick={buka} className={TOMBOL}>
          <Menu aria-hidden className="size-5" />
        </button>
        <dialog
          {...laci}
          aria-label={label}
          className="laci fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-72 max-w-[84vw] rounded-l-[2rem] border-l-2 border-white/15 bg-(--film) text-[#f4f2ed] md:w-88"
        >
          {/* Tinggi baris atas dan jarak kanannya sama dengan navbar, jadi tombol X pas di atas tombol menu. */}
          <div
            onClick={(e) => (e.target as Element).closest("a") && tutup()}
            className="flex min-h-full flex-col pr-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-4 sm:pr-8 sm:pl-6"
          >
            <div className="flex h-18 shrink-0 items-center justify-between pl-5">
              <span className="font-bold opacity-70">{label}</span>
              <button type="button" aria-label={tutupMenu} onClick={tutup} className={TOMBOL}>
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <nav aria-label={label} className="mt-2 flex-1 pb-6">
              <ul className="space-y-1">
                {menu.map(({ id, nama }, i) => {
                  const Ikon = IKON[id]
                  return (
                    <li key={id}>
                      <TautanBagian {...tautan(id)} style={gayaStiker(i)} className={`flex h-13 items-center gap-4 px-5 text-xl tracking-tight active:bg-white/15 ${STIKER}`}>
                        <Ikon aria-hidden className="size-5 shrink-0" />
                        {nama}
                      </TautanBagian>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <div className="space-y-3 border-t-2 border-white/10 pt-5">
              <div className="grid grid-cols-2 gap-1 rounded-full bg-white/8 p-1">
                <Suspense>
                  {locales.map((kode) => (
                    <TautanBahasa key={kode} kode={kode} lang={lang} className="flex h-10 items-center justify-center gap-2 rounded-full text-sm font-bold aria-current:bg-white/15" />
                  ))}
                </Suspense>
              </div>
              <div className="flex h-12 items-center justify-between rounded-full bg-white/8 pr-0.5 pl-5 text-sm font-bold">
                <span className="flex items-center gap-3">
                  <IkonTema />
                  {tema}
                </span>
                <TemaSejajar lang={lang} />
              </div>
              <TautanBagian bagian="kontak" lang={lang} className="flex h-12 items-center justify-center rounded-full bg-(--lavender) font-bold text-[#17141f]">
                {ajakan}
              </TautanBagian>
            </div>
          </div>
        </dialog>
      </div>
    </>
  )
}
