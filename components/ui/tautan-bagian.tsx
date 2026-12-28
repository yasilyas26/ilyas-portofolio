"use client"

import Link from "next/link"
import type { ComponentProps } from "react"
import type { Locale } from "@/content/site"
import { gulirKe } from "@/lib/gulir"
import { alamatGrafis, type BagianGrafis } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"

/** Tautan ke bagian portofolio Graphic Designer, misalnya /id/graphic-design/karya. Tanpa `bagian` ke heronya. Kalau halamannya sudah terbuka, cukup digulir. */
export function TautanBagian({ bagian, lang, ...props }: { bagian?: BagianGrafis; lang: Locale } & Omit<ComponentProps<typeof Link>, "href" | "onClick">) {
  const href = alamatGrafis(lang, bagian)

  return (
    <Link
      // Isi semua alamatnya sama, jadi tidak perlu dimuat lebih dulu satu per satu.
      prefetch={false}
      transitionTypes={TANPA_ANIMASI}
      {...props}
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !gulirKe(bagian ?? "beranda")) return
        e.preventDefault()
        if (window.location.pathname !== href) window.history.pushState(null, "", href)
      }}
    />
  )
}
