"use client"

import { startTransition, useState, ViewTransition } from "react"
import { ProyekCard } from "@/components/proyek-card"
import { KATEGORI, type Kategori, type Proyek } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import type { Logo } from "@/lib/logo"
import { cn } from "@/lib/utils"

/** Daftar proyek dengan tombol kategori. Tombolnya muncul kalau ada minimal dua kategori. */
export function ProyekDaftar({
  daftar,
  logo,
  lang,
}: {
  daftar: Proyek[]
  logo: Record<string, Logo>
  lang: Locale
}) {
  const t = dictionaries[lang]
  const [pilihan, setPilihan] = useState<Kategori | null>(null)

  // Kategori tanpa proyek tidak ditampilkan.
  const kategori = KATEGORI.filter((k) => daftar.some((p) => p.kategori.includes(k)))
  // Kategori yang sudah tidak ada dianggap "Semua".
  const aktif = pilihan && kategori.includes(pilihan) ? pilihan : null
  const tampil = aktif ? daftar.filter((p) => p.kategori.includes(aktif)) : daftar

  const tombol = [
    { kunci: null, label: t.semua },
    ...kategori.map((k) => ({ kunci: k, label: k })),
  ]

  return (
    <>
      {kategori.length > 1 && (
        <div role="group" aria-label={t.saringKategori} className="mt-8 flex flex-wrap gap-2">
          {tombol.map(({ kunci, label }) => (
            <button
              key={kunci ?? ""}
              type="button"
              aria-pressed={kunci === aktif}
              onClick={() => startTransition(() => setPilihan(kunci))}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors",
                kunci === aktif
                  ? "border-foreground bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {tampil.map((proyek) => (
          <ViewTransition key={proyek.id}>
            <div>
              <ProyekCard proyek={proyek} logo={logo} lang={lang} />
            </div>
          </ViewTransition>
        ))}
      </div>
    </>
  )
}
