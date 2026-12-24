"use client"

import { Menu } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { ScrollLink } from "@/components/ui/scroll-link"
import { dictionaries, type Locale } from "@/content/site"
import { alamat, diBeranda, halamanDari, type Halaman } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"
import { useTutupLuar } from "@/lib/tutup-luar"
import { cn } from "@/lib/utils"

const MENU: Halaman[] = ["pengalaman", "proyek", "tentang"]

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
  return halamanDari(pathname.split("/")[2])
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
              "block rounded-full px-2 py-1.5 text-sm lg:px-4 transition-colors",
              aktif === id ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {dictionaries[lang][id]}
          </TautanMenu>
        </li>
      ))}
    </ul>
  )
}

/** Menu lipat di HP: tautan yang sama, tombol tema, dan tombol kontak. */
export function NavMenu({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const menu = useRef<HTMLDetailsElement>(null)
  useTutupLuar(menu)

  return (
    <details ref={menu} className="relative md:hidden">
      <summary
        aria-label={t.menu}
        className="grid size-9 cursor-pointer list-none place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </summary>
      <ul className="absolute top-full right-0 mt-3 w-52 rounded-xl border bg-background p-1 shadow-lg">
        {MENU.map((id) => (
          <li key={id}>
            <TautanMenu
              target={id}
              lang={lang}
              onClick={() => menu.current?.removeAttribute("open")}
              className="block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted"
            >
              {t[id]}
            </TautanMenu>
          </li>
        ))}
        <li className="mt-1 flex items-center justify-between border-t pt-1 pl-3 text-sm">
          {t.tema}
          <ThemeToggle label={t.gantiTema} />
        </li>
        <li className="p-1 pt-2">
          <ScrollLink
            target="kontak"
            lang={lang}
            onClick={() => menu.current?.removeAttribute("open")}
            className="block rounded-full bg-foreground px-4 py-2.5 text-center text-sm font-bold text-background"
          >
            {t.hubungiSaya}
          </ScrollLink>
        </li>
      </ul>
    </details>
  )
}
