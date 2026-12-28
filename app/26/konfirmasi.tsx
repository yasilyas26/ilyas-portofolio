"use client"

import { createContext, useContext, useEffect, useId, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { kartu, tombol, tombolGaris } from "./gaya"

type Pertanyaan = {
  judul: string
  pesan: string
  /** Tulisan tombol setuju. */
  ya: string
  /** Tidak bisa dibatalkan: fokus awalnya di tombol Batal. */
  bahaya?: boolean
  /** Hanya memberi tahu, jadi tidak ada tombol Batal. */
  tanpaBatal?: boolean
}
type Tanya = (p: Pertanyaan) => Promise<boolean>

const Konteks = createContext<Tanya>(async () => false)

/** Menampilkan dialog konfirmasi. Hasilnya true kalau disetujui. */
export const useKonfirmasi = () => useContext(Konteks)

export function Konfirmasi({ children }: { children: React.ReactNode }) {
  const [buka, setBuka] = useState<(Pertanyaan & { jawab: (setuju: boolean) => void }) | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  // Fungsinya tetap sama di tiap render, jadi formulir yang memakainya tidak ikut dirender ulang.
  const [tanya] = useState<Tanya>(() => (p: Pertanyaan) => new Promise<boolean>((jawab) => setBuka({ ...p, jawab })))

  useEffect(() => {
    if (buka) dialog.current?.showModal()
  }, [buka])

  const selesai = (setuju: boolean) => {
    dialog.current?.close()
    buka?.jawab(setuju)
    setBuka(null)
  }

  return (
    <Konteks value={tanya}>
      {children}
      {buka && (
        <dialog
          ref={dialog}
          role="alertdialog"
          aria-labelledby={`${id}-judul`}
          aria-describedby={`${id}-pesan`}
          // Tombol Esc.
          onCancel={(e) => {
            e.preventDefault()
            selesai(false)
          }}
          className={cn(
            kartu,
            "m-auto w-[calc(100%-2rem)] max-w-md border p-6 text-foreground shadow-2xl shadow-black/30 backdrop:bg-black/60 open:animate-[blur-fade_0.2s_ease-out]",
          )}
        >
          <h2 id={`${id}-judul`} className="text-xl font-semibold tracking-tight">
            {buka.judul}
          </h2>
          <p id={`${id}-pesan`} className="mt-2 text-muted-foreground">
            {buka.pesan}
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            {!buka.tanpaBatal && (
              <button type="button" autoFocus={buka.bahaya} onClick={() => selesai(false)} className={cn(tombolGaris, "min-h-11 px-6")}>
                Batal
              </button>
            )}
            <button type="button" autoFocus={!buka.bahaya} onClick={() => selesai(true)} className={tombol}>
              {buka.ya}
            </button>
          </div>
        </dialog>
      )}
    </Konteks>
  )
}
