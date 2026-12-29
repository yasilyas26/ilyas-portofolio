"use client"

import { ChevronDown } from "lucide-react"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { Bendera } from "@/components/bendera"
import { locales, type Locale } from "@/content/site"
import { catatPosisi } from "@/lib/gulir"
import { padanan } from "@/lib/i18n"
import { useTutupLuar } from "@/lib/tutup-luar"
import { cn } from "@/lib/utils"

const NAMA: Record<Locale, string> = { id: "Indonesia", en: "English" }
const GULIR = "gulirBahasa"

/** Tautan biasa: ganti bahasa memuat ulang halaman, lalu kembali ke posisi gulir yang sama. */
export function TautanBahasa({ kode, lang, className }: { kode: Locale; lang: Locale; className?: string }) {
  const pathname = usePathname()

  return (
    <a
      href={padanan(pathname, kode)}
      hrefLang={kode}
      lang={kode}
      aria-current={kode === lang ? "true" : undefined}
      onClick={(e) => {
        // Alamatnya bisa sudah berganti karena digulir ke bagian lain (gantiAlamat di lib/gulir.ts).
        e.currentTarget.href = padanan(window.location.pathname, kode)
        try {
          sessionStorage.setItem(GULIR, String(window.scrollY))
        } catch {}
      }}
      className={className}
    >
      <Bendera kode={kode} />
      {NAMA[kode]}
    </a>
  )
}

export function LangSwitch({ lang, label }: { lang: Locale; label: string }) {
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    // Kembalikan posisi gulir setelah halaman dimuat ulang dalam bahasa lain.
    try {
      const y = Number(sessionStorage.getItem(GULIR))
      sessionStorage.removeItem(GULIR)
      if (y) {
        catatPosisi(y)
        window.scrollTo(0, y)
      }
    } catch {}
  }, [])
  useTutupLuar(menu)

  return (
    <details ref={menu} className="group relative mr-1">
      <summary
        aria-label={label}
        className="flex h-9 md:pointer-coarse:h-11 md:pointer-coarse:px-3 cursor-pointer list-none items-center gap-1 rounded-full border bg-muted pr-2 pl-2.5 text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent [&::-webkit-details-marker]:hidden"
      >
        <Bendera kode={lang} />
        <ChevronDown aria-hidden className="size-3.5 transition-transform group-open:rotate-180" />
      </summary>
      <ul className="absolute top-full right-0 mt-3 w-48 overflow-hidden rounded-xl border bg-background p-1 shadow-lg">
        {locales.map((kode) => (
          <li key={kode}>
            <TautanBahasa
              kode={kode}
              lang={lang}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted pointer-coarse:py-3",
                kode === lang && "bg-muted font-medium",
              )}
            />
          </li>
        ))}
      </ul>
    </details>
  )
}
