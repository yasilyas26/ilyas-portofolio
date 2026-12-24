"use client"

import { useState } from "react"
import { Avatar } from "@/components/ui/avatar"
import type { IsiSitus } from "@/content/isi"
import type { Proyek } from "@/content/proyek"
import { BAGIAN, SKEMA } from "@/lib/skema-isi"
import { cn } from "@/lib/utils"
import { keluar } from "./actions"
import { EditorBagian } from "./editor-bagian"
import { PanelProyek } from "./panel-proyek"

const TAB = [
  { id: "proyek" as const, nama: "Proyek" },
  ...BAGIAN.map((id) => ({ id, nama: SKEMA[id].nama })),
]

const tautan =
  "cursor-pointer rounded-md px-3 py-2 text-left text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"

export function Panel({
  proyek,
  isi,
  siapSimpan,
}: {
  proyek: Proyek[]
  isi: IsiSitus
  siapSimpan: boolean
}) {
  const [tab, setTab] = useState<(typeof TAB)[number]["id"]>("proyek")

  return (
    <>
      <header className="flex items-center gap-4 border-b pb-6">
        <Avatar key={isi.beranda.foto.src} src={isi.beranda.foto.src} className="size-14 rounded-lg" />
        <p className="text-2xl font-semibold tracking-tight">{isi.beranda.panggilan}</p>
        <span aria-hidden className="text-muted-foreground">
          »
        </span>
        <h1 className="font-medium">Isi situs</h1>
      </header>

      <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-[12rem_minmax(0,1fr)]">
        {/* Layar lebar: menu di samping. HP: satu baris yang bisa digeser. */}
        <aside className="flex min-w-0 items-center gap-1 overflow-x-auto max-md:-mx-4 max-md:px-4 max-md:pb-2 md:sticky md:top-6 md:flex-col md:items-stretch md:self-start">
          <a href="/" target="_blank" className={cn(tautan, "underline underline-offset-4 max-md:order-2")}>
            Lihat situs
          </a>
          <nav
            aria-label="Bagian situs"
            className="flex gap-1 md:my-2 md:flex-col md:border-y md:py-3"
          >
            {TAB.map(({ id, nama }) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? "true" : undefined}
                onClick={() => {
                  setTab(id)
                  window.scrollTo(0, 0)
                }}
                className={cn(tautan, tab === id && "bg-muted font-medium text-foreground")}
              >
                {nama}
              </button>
            ))}
          </nav>
          <form action={keluar} className="max-md:order-3">
            <button className={cn(tautan, "w-full")}>Keluar</button>
          </form>
        </aside>

        <div className="min-w-0">
          {!siapSimpan && (
            <p role="alert" className="mb-6 rounded-lg border border-primary p-4 text-sm">
              Vercel Blob belum terhubung, jadi perubahan belum bisa disimpan. Buka
              Vercel, tab Storage, lalu buat Blob store privat untuk proyek ini.
            </p>
          )}
          {/* Semua tetap terpasang, supaya isian yang belum disimpan tidak hilang saat pindah menu. */}
          <section hidden={tab !== "proyek"}>
            <PanelProyek daftar={proyek} />
          </section>
          {BAGIAN.map((id) => (
            <section key={id} hidden={tab !== id}>
              <EditorBagian bagian={id} nilai={isi[id]} />
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
