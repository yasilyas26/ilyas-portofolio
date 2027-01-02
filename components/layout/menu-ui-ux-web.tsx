"use client"

import { Asterisk, BriefcaseBusiness, Menu, Shapes, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { TautanBahasa } from "@/components/layout/lang-switch"
import { IkonTema, TemaSejajar } from "@/components/layout/theme-toggle"
import { ScrollLink } from "@/components/ui/scroll-link"
import { dictionaries, locales, type Locale } from "@/content/site"
import { alamat, diBeranda, halamanDari, type Halaman } from "@/lib/i18n"
import { useLaci } from "@/lib/laci"
import { TANPA_ANIMASI } from "@/lib/transisi"
import { cn } from "@/lib/utils"

const IKON = { pengalaman: BriefcaseBusiness, proyek: Shapes, tentang: Asterisk }
const MENU = ["pengalaman", "proyek", "tentang"] as const

/** Proyek membuka halamannya sendiri, yang lain bagian di beranda. */
function TautanMenu({ target, lang, ...sisa }: ComponentProps<typeof ScrollLink>) {
  if (target !== "proyek") return <ScrollLink target={target} lang={lang} {...sisa} />
  return <Link prefetch transitionTypes={TANPA_ANIMASI} {...sisa} href={alamat(lang, target)} />
}

/** Bagian beranda yang sedang dibaca. Di halaman proyek selalu "proyek". */
function useBagianAktif() {
  const pathname = usePathname()
  const beranda = diBeranda(pathname)
  const [bagian, setBagian] = useState<Halaman | null>(null)

  useEffect(() => {
    if (!beranda) return
    const cek = () => {
      const batas = window.innerHeight * 0.4
      // Urutan di menu boleh beda dengan urutan di halaman, jadi pilih yang posisinya paling bawah.
      const lewat = [...MENU, "kontak" as const]
        .map((id) => ({ id, el: document.getElementById(id) }))
        .filter(({ el }) => el && el.getClientRects().length > 0)
        .map(({ id, el }) => ({ id, atas: el!.getBoundingClientRect().top }))
        .filter(({ atas }) => atas < batas)
        .sort((x, y) => y.atas - x.atas)
      setBagian(lewat[0]?.id ?? null)
    }
    cek()
    window.addEventListener("scroll", cek, { passive: true })
    return () => window.removeEventListener("scroll", cek)
  }, [beranda])

  if (beranda) return bagian
  return halamanDari(pathname.split("/")[3])
}

/** Tautan sejajar di layar lebar. */
export function NavLinks({ lang }: { lang: Locale }) {
  const pathname = usePathname()
  const aktif = useBagianAktif()
  const alamatAwal = useRef(pathname)
  const daftar = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const cek = () => daftar.current?.closest("header")?.toggleAttribute("data-digulir", window.scrollY > 24)
    cek()
    window.addEventListener("scroll", cek, { passive: true })
    return () => window.removeEventListener("scroll", cek)
  }, [])

  useLayoutEffect(() => {
    // Animasi pembuka hanya untuk halaman pertama. Lihat .lanjut di globals.css.
    if (pathname !== alamatAwal.current) document.documentElement.classList.add("lanjut")
  }, [pathname])

  return (
    <ul ref={daftar} className="navbar-menu absolute left-1/2 flex -translate-x-1/2 items-center p-1 max-md:hidden">
      {MENU.map((id) => (
        <li key={id}>
          <TautanMenu
            target={id}
            lang={lang}
            aria-current={aktif === id ? "location" : undefined}
            className={cn(
              "block rounded-full px-2 py-1.5 text-sm font-medium transition-colors lg:px-4 pointer-coarse:px-3 pointer-coarse:py-3 lg:pointer-coarse:px-4",
              aktif === id ? "text-primary" : "text-foreground hover:text-primary",
            )}
          >
            {dictionaries[lang][id]}
          </TautanMenu>
        </li>
      ))}
    </ul>
  )
}

/** Laci menu di HP, masuk dari kanan: tautan yang sama, bahasa, tema, dan tombol kontak. */
export function NavMenu({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const aktif = useBagianAktif()
  const { buka, tutup, laci } = useLaci("48rem")

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={t.menu}
        aria-haspopup="dialog"
        onClick={buka}
        className="ml-1 grid size-9 cursor-pointer place-items-center rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent"
      >
        <Menu aria-hidden className="size-[1.125rem]" />
      </button>
      <dialog
        {...laci}
        aria-label={t.menu}
        className="laci fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-72 max-w-[84vw] rounded-l-[2rem] border-l bg-background text-foreground"
      >
        {/* Susunannya sama dengan laci Graphic Designer (menu-graphic-design.tsx). Tinggi baris atas dan jarak tepinya sama dengan navbar, jadi tombol X pas di atas tombol menu. */}
        <div className="flex min-h-full flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex h-20 shrink-0 items-center justify-between pl-5">
            <span className="font-medium text-muted-foreground">{t.menu}</span>
            <button
              type="button"
              aria-label={t.tutupMenu}
              onClick={tutup}
              className="grid size-9 cursor-pointer place-items-center rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary"
            >
              <X aria-hidden className="size-[1.125rem]" />
            </button>
          </div>
          <ul className="flex-1 space-y-1 pb-6">
            {MENU.map((id) => {
              const Ikon = IKON[id]
              return (
                <li key={id}>
                  <TautanMenu
                    target={id}
                    lang={lang}
                    onClick={tutup}
                    aria-current={aktif === id ? "location" : undefined}
                    className={cn(
                      "flex h-13 items-center gap-4 rounded-full px-5 text-xl font-medium tracking-tight transition-colors hover:bg-muted",
                      aktif === id && "bg-muted text-primary",
                    )}
                  >
                    <Ikon aria-hidden className="size-5 shrink-0" />
                    {t[id]}
                  </TautanMenu>
                </li>
              )
            })}
          </ul>
          <div className="space-y-3 border-t pt-5">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-muted p-1">
              {locales.map((kode) => (
                <TautanBahasa
                  key={kode}
                  kode={kode}
                  lang={lang}
                  className="flex h-10 items-center justify-center gap-2 rounded-full text-sm font-medium aria-current:bg-foreground/10"
                />
              ))}
            </div>
            <div className="flex h-12 items-center justify-between rounded-full bg-muted pr-0.5 pl-5 text-sm font-medium">
              <span className="flex items-center gap-3">
                <IkonTema />
                {t.tema}
              </span>
              <TemaSejajar lang={lang} />
            </div>
            <ScrollLink
              target="kontak"
              lang={lang}
              onClick={tutup}
              className="flex h-12 items-center justify-center rounded-full bg-foreground font-bold text-background"
            >
              {t.hubungiSaya}
            </ScrollLink>
          </div>
        </div>
      </dialog>
    </div>
  )
}
