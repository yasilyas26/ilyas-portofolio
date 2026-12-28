"use client"

import Link from "next/link"
import type { ComponentProps } from "react"
import type { Locale } from "@/content/site"
import { alamat, diBeranda } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"

/** Tautan ke hero di beranda, atau ke hero halaman `ke`. Kalau sudah di sana, cukup digulir ke atas. */
export function TautanHero({ lang, ke, ...props }: { lang: Locale; ke?: string } & Omit<ComponentProps<typeof Link>, "href" | "onClick">) {
  const href = ke ?? alamat(lang)

  return (
    <Link
      prefetch
      transitionTypes={TANPA_ANIMASI}
      {...props}
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        // Dibaca saat diklik, jadi tidak perlu usePathname dan Suspense.
        const { pathname } = window.location
        // Bagian dari halamannya, seperti /id/graphic-design/karya, juga dihitung sudah di sana.
        if (ke ? pathname !== ke && !pathname.startsWith(`${ke}/`) : !diBeranda(pathname)) return
        e.preventDefault()
        const halus = !matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: 0, behavior: halus ? "smooth" : "auto" })
        if (pathname !== href) window.history.pushState(null, "", href)
      }}
    />
  )
}
