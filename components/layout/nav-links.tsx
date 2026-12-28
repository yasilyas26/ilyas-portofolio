"use client"

import { Menu, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { ScrollLink } from "@/components/ui/scroll-link"
import { dictionaries, type Locale } from "@/content/site"
import { alamat, diBeranda, halamanDari, type Halaman } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"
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

/** Laci menu di HP, masuk dari kanan: tautan yang sama, tombol tema, dan tombol kontak. */
export function NavMenu({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const aktif = useBagianAktif()
  const laci = useRef<HTMLDialogElement>(null)
  const sentuh = useRef({ x: 0, y: 0 })
  const tutup = () => laci.current?.close()

  useEffect(() => {
    const el = laci.current
    // Di layar lebar tombolnya hilang, jadi laci yang masih terbuka ikut ditutup.
    const lebar = window.matchMedia("(min-width: 48rem)")
    const cek = () => lebar.matches && el?.close()
    lebar.addEventListener("change", cek)
    return () => {
      lebar.removeEventListener("change", cek)
      el?.close()
    }
  }, [])

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label={t.menu}
        aria-haspopup="dialog"
        onClick={() => laci.current?.showModal()}
        className="ml-1 grid size-9 cursor-pointer place-items-center rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent"
      >
        <Menu aria-hidden className="size-[1.125rem]" />
      </button>
      <dialog
        ref={laci}
        aria-label={t.menu}
        // Isi laci menutupi seluruh dialog, jadi klik yang kena dialognya langsung berarti di luar laci.
        onClick={(e) => e.target === e.currentTarget && tutup()}
        onTouchStart={(e) => {
          sentuh.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
        }}
        onTouchEnd={(e) => {
          const x = e.changedTouches[0].clientX - sentuh.current.x
          const y = e.changedTouches[0].clientY - sentuh.current.y
          if (x > 60 && x > Math.abs(y) * 1.5) tutup()
        }}
        className="laci fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-64 max-w-[80vw] border-l bg-background text-foreground"
      >
        {/* Tinggi baris atas dan jarak tepinya sama dengan navbar, jadi tombol X pas di atas tombol menu. */}
        <div className="flex min-h-full flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex h-20 shrink-0 items-center justify-between pl-3">
            <span className="text-sm text-muted-foreground">{t.menu}</span>
            <button
              type="button"
              aria-label={t.tutupMenu}
              onClick={tutup}
              className="grid size-9 cursor-pointer place-items-center rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent"
            >
              <X aria-hidden className="size-[1.125rem]" />
            </button>
          </div>
          <ul>
            {MENU.map((id) => (
              <li key={id}>
                <TautanMenu
                  target={id}
                  lang={lang}
                  onClick={tutup}
                  aria-current={aktif === id ? "location" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2.5 text-lg font-medium tracking-tight transition-colors hover:bg-muted",
                    aktif === id && "text-primary",
                  )}
                >
                  {t[id]}
                </TautanMenu>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <div className="flex items-center justify-between border-t py-3 pl-3 text-sm">
              {t.tema}
              <ThemeToggle label={t.gantiTema} />
            </div>
            <ScrollLink
              target="kontak"
              lang={lang}
              onClick={tutup}
              className="block rounded-full bg-foreground px-4 py-2.5 text-center text-sm font-bold text-background"
            >
              {t.hubungiSaya}
            </ScrollLink>
          </div>
        </div>
      </dialog>
    </div>
  )
}
