"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ComponentProps } from "react"
import type { Locale } from "@/content/site"
import { gulirKe } from "@/lib/gulir"
import { alamat, diBeranda, type Halaman } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"

/** Tautan ke bagian beranda, misalnya /en/ui-ux-web/experience. Kalau sudah di beranda, cukup digulir. */
export function ScrollLink({
  target,
  lang,
  onClick,
  ...props
}: { target: Halaman; lang: Locale } & Omit<ComponentProps<typeof Link>, "href">) {
  const pathname = usePathname()
  const href = alamat(lang, target)

  return (
    <Link
      transitionTypes={TANPA_ANIMASI}
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e)
        const klikBiasa = !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
        if (!klikBiasa) return
        if (!diBeranda(pathname) || !gulirKe(target)) return
        e.preventDefault()
        // /proyek adalah halaman sendiri, jadi alamatnya tidak ikut diganti.
        if (target !== "proyek" && pathname !== href) window.history.pushState(null, "", href)
      }}
    />
  )
}
