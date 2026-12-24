import Link from "next/link"
import { ViewTransition } from "react"
import { LogoProyek } from "@/components/logo-proyek"
import { Gambar } from "@/components/ui/gambar"
import type { Proyek } from "@/content/proyek"
import type { Locale } from "@/content/site"
import { alamatProyek } from "@/lib/i18n"

/** Kartu ringkas: gambar mini, nama, dan kategori. */
export function ProyekKecil({ proyek, lang }: { proyek: Proyek; lang: Locale }) {
  return (
    <Link prefetch href={alamatProyek(lang, proyek.id)} className="group block rounded-lg">
      <ViewTransition name={`proyek-${proyek.id}`} share="auto" default="none">
        <Gambar
          src={proyek.gambar}
          alt=""
          sizes="(min-width: 1024px) 260px, 50vw"
          className="rounded-lg"
        />
      </ViewTransition>
      <h3 className="mt-3 flex items-center gap-2 font-medium transition-colors group-hover:text-primary">
        <LogoProyek proyek={proyek} className="size-6" />
        <span className="truncate">{proyek.nama}</span>
      </h3>
      <p className="mt-0.5 truncate text-sm text-muted-foreground">{proyek.kategori.join(", ")}</p>
    </Link>
  )
}
