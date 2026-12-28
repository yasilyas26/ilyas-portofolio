"use client"

import { LayoutGrid, type LucideIcon } from "lucide-react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"
import { isiKartu, kartu } from "./gaya"

type Butir<T extends string> = { id: T; nama: string; ikon: LucideIcon }

/** Navbar bawah di HP: tombol "Lainnya" di tengah, diapit menu utama. Sisanya ada di dalam "Lainnya". */
export function MenuHp<T extends string>({
  menu,
  utama,
  tab,
  onPindah,
}: {
  menu: Butir<T>[]
  /** Menu yang selalu tampil. Jumlahnya genap. Kalau semuanya tampil (empat menu), tidak ada tombol tengah. */
  utama: T[]
  tab: T
  onPindah: (id: T) => void
}) {
  const laci = useRef<HTMLDialogElement>(null)
  const tampil = menu.filter((m) => utama.includes(m.id))
  const sisa = menu.filter((m) => !utama.includes(m.id))
  const tengah = tampil.length / 2
  // Kalau sisanya hanya satu, tombol tengah langsung membukanya, tanpa laci.
  const satu = sisa.length === 1 ? sisa[0] : null
  const IkonTengah = satu?.ikon ?? LayoutGrid
  const diSisa = sisa.some((m) => m.id === tab)

  useEffect(() => {
    // Di layar lebar navbar ini hilang, jadi laci yang masih terbuka ikut ditutup.
    const lebar = window.matchMedia("(min-width: 64rem)")
    const cek = () => lebar.matches && laci.current?.close()
    lebar.addEventListener("change", cek)
    return () => lebar.removeEventListener("change", cek)
  }, [])

  const tombol = ({ id, nama, ikon: Ikon }: Butir<T>) => {
    const aktif = tab === id
    return (
      <button
        key={id}
        type="button"
        aria-current={aktif ? "page" : undefined}
        onClick={() => onPindah(id)}
        className={cn(
          "flex min-w-0 cursor-pointer flex-col items-center gap-0.5 rounded-2xl py-1 text-xs transition-colors",
          aktif ? "font-bold" : "font-medium text-muted-foreground",
        )}
      >
        <span className={cn("grid size-9 place-items-center rounded-full transition-colors", aktif && "bg-primary text-primary-foreground")}>
          <Ikon aria-hidden className="size-5" />
        </span>
        {nama}
      </button>
    )
  }

  return (
    <div className="lg:hidden">
      <nav
        aria-label="Bagian situs"
        className={cn(
          kartu,
          "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 mx-auto grid max-w-md border p-1.5 shadow-xl shadow-black/25",
          satu ? "grid-cols-3" : sisa.length ? "grid-cols-5" : "grid-cols-4",
        )}
      >
        {tampil.slice(0, tengah).map(tombol)}
        {sisa.length > 0 && (
          <button
            type="button"
            aria-haspopup={satu ? undefined : "dialog"}
            onClick={() => (satu ? onPindah(satu.id) : laci.current?.showModal())}
            className="flex min-w-0 cursor-pointer flex-col items-center justify-end gap-0.5 rounded-2xl py-1 text-xs font-bold"
          >
            {/* Menonjol ke atas navbar. */}
            <span
              className={cn(
                "-mt-7 grid size-14 place-items-center rounded-full border-4 border-background shadow-lg shadow-black/25 dark:border-muted",
                diSisa ? "bg-primary text-primary-foreground" : "bg-foreground text-background",
              )}
            >
              <IkonTengah aria-hidden className="size-6" />
            </span>
            {satu?.nama ?? "Lainnya"}
            {diSisa && <span className="sr-only">, sedang di {sisa.find((m) => m.id === tab)?.nama}</span>}
          </button>
        )}
        {tampil.slice(tengah).map(tombol)}
      </nav>

      <dialog
        ref={laci}
        aria-label="Menu lainnya"
        // Isinya menutupi seluruh dialog, jadi klik yang kena dialognya langsung berarti di luar laci.
        onClick={(e) => e.target === e.currentTarget && laci.current?.close()}
        className={cn(
          kartu,
          "fixed inset-x-3 top-auto bottom-[max(0.75rem,env(safe-area-inset-bottom))] m-0 mx-auto w-auto max-w-md border text-foreground backdrop:bg-black/60 open:animate-[blur-fade_0.25s_ease-out]",
        )}
      >
        <div className="p-4">
          <h2 className="px-1 text-lg font-semibold">Menu lainnya</h2>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {sisa.map(({ id, nama, ikon: Ikon }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={tab === id ? "page" : undefined}
                  onClick={() => {
                    laci.current?.close()
                    onPindah(id)
                  }}
                  className={cn(
                    "flex w-full cursor-pointer flex-col items-center gap-2 rounded-2xl px-1 py-4 text-sm font-medium",
                    tab === id ? "bg-primary text-primary-foreground" : isiKartu,
                  )}
                >
                  <Ikon aria-hidden className="size-5" />
                  {nama}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => laci.current?.close()}
            className="mt-3 w-full cursor-pointer rounded-full bg-foreground py-3 text-sm font-bold text-background"
          >
            Tutup
          </button>
        </div>
      </dialog>
    </div>
  )
}
