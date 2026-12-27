"use client"

import { ArrowDown, ArrowUp, X } from "lucide-react"
import { createContext, useContext, useEffect, useState, useTransition } from "react"
import { IkonLogo } from "@/components/ikon-logo"
import type { Logo } from "@/lib/logo"
import { cn } from "@/lib/utils"
import { aturLogo, cariLogo, type Hasil } from "./actions"
import { kolom, tombolGaris } from "./gaya"
import { useKonfirmasi } from "./konfirmasi"
import { perkecil } from "./perkecil"

/** Logo semua teknologi yang sudah dipakai di situs. */
export const LogoTeknologi = createContext<Record<string, Logo>>({})

const pecah = (teks: string) => [...new Set(teks.split(",").map((t) => t.trim()).filter(Boolean))]

/**
 * Daftar teknologi beserta logonya. Nilainya satu teks yang dipisah koma. `nilai` hanya dibaca saat dipasang.
 * Yang masih diketik ikut dikirim ke `ubah`, jadi tidak hilang kalau langsung disimpan.
 */
export function IsianTeknologi({
  label,
  nilai,
  maks,
  ubah,
}: {
  label: string
  nilai: string
  maks: number
  ubah: (v: string) => void
}) {
  const tersimpan = useContext(LogoTeknologi)
  // Untuk nama yang baru diketik. null: sudah dicari, logonya tidak ada.
  const [dicari, setDicari] = useState<Record<string, Logo | null>>({})
  const [ketikan, setKetikan] = useState("")
  const [hasil, setHasil] = useState<Hasil>(null)
  const [proses, mulai] = useTransition()
  const tanya = useKonfirmasi()
  const [daftar, setDaftar] = useState(() => pecah(nilai))
  const logo = (nama: string) => tersimpan[nama] ?? dicari[nama]

  const baru = daftar.filter((n) => logo(n) === undefined).join(",")
  useEffect(() => {
    if (!baru) return
    let batal = false
    const nama = pecah(baru)
    cariLogo(nama)
      .then((ketemu) => {
        if (!batal) setDicari((d) => ({ ...d, ...Object.fromEntries(nama.map((n) => [n, ketemu[n] ?? null])) }))
      })
      // Hanya pratinjau. Tanpa ini isiannya tetap bisa disimpan.
      .catch(() => {})
    return () => {
      batal = true
    }
  }, [baru])

  const kirim = (d: string[], sisa: string) => ubah(pecah([...d, sisa].join(",")).join(", "))
  const ganti = (d: string[]) => {
    setDaftar(d)
    kirim(d, ketikan)
  }
  const tambah = () => {
    if (!ketikan.trim()) return
    const isi = pecah([...daftar, ketikan].join(","))
    if (isi.join(", ").length > maks) {
      setHasil({ ok: false, pesan: "Daftarnya sudah penuh. Hapus salah satu dulu." })
      return
    }
    setDaftar(isi)
    setKetikan("")
    kirim(isi, "")
    setHasil(null)
  }
  const geser = (dari: number, ke: number) => {
    const salinan = [...daftar]
    salinan.splice(ke, 0, ...salinan.splice(dari, 1))
    ganti(salinan)
  }
  const kirimLogo = async (nama: string, file: File | null) => {
    const setuju = await tanya({
      judul: file ? `Pakai logo ini untuk ${nama}?` : `Hapus logo ${nama}?`,
      pesan: file
        ? "Logonya langsung tampil di semua tempat yang memakai nama ini."
        : "Situs akan memakai logo otomatis, atau hanya namanya kalau logonya tidak ada.",
      ya: file ? "Ya, pakai" : "Ya, hapus",
      bahaya: !file,
    })
    if (!setuju) return
    setHasil(null)
    mulai(async () => {
      const form = new FormData()
      if (file)
        try {
          form.set("logo", await perkecil(file, 256), "logo")
        } catch {
          setHasil({ ok: false, pesan: "Gambar tidak bisa dibaca. Pakai PNG, JPG, atau WebP." })
          return
        }
      try {
        const h = await aturLogo(nama, form)
        setHasil(h)
        // Dicari ulang, supaya logo yang baru langsung terlihat.
        if (h?.ok) {
          const ketemu = await cariLogo([nama])
          setDicari((d) => ({ ...d, [nama]: ketemu[nama] ?? null }))
        }
      } catch {
        setHasil({ ok: false, pesan: "Koneksi ke server gagal. Coba lagi." })
      }
    })
  }

  const ikon =
    "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-foreground/10 disabled:cursor-default disabled:opacity-30"

  return (
    <fieldset className="min-w-0 text-sm">
      <legend>{label}</legend>
      <p className="mt-1 text-muted-foreground">
        Logo merek terkenal muncul otomatis. Kalau tidak ada atau kurang pas, upload sendiri. Sekali upload, logonya dipakai
        di semua proyek dan di Kemampuan teknis.
      </p>
      {daftar.length > 0 && (
        <ul className="mt-3 grid grid-cols-1 gap-2 xl:grid-cols-2">
          {daftar.map((nama, i) => {
            const l = logo(nama)
            return (
              <li key={nama} className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border p-2">
                <span className="flex min-w-0 flex-1 basis-32 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/10">
                    {l ? <IkonLogo logo={l} className="size-5" /> : <span aria-hidden className="font-bold">{nama[0]}</span>}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-medium">{nama}</span>
                    {l === null && <span className="block text-xs text-muted-foreground">Belum ada logo</span>}
                  </span>
                </span>
                <span className="flex items-center">
                  <label
                    className={cn(tombolGaris, "relative mr-1 px-3 py-1.5 focus-within:outline-2 focus-within:outline-primary")}
                  >
                    {l ? "Ganti logo" : "Upload logo"}
                    <input
                      type="file"
                      aria-label={`${l ? "Ganti" : "Upload"} logo ${nama}`}
                      accept="image/png,image/jpeg,image/webp"
                      disabled={proses}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        e.target.value = ""
                        if (file) kirimLogo(nama, file)
                      }}
                    />
                  </label>
                  {typeof l === "string" && (
                    <button type="button" disabled={proses} onClick={() => kirimLogo(nama, null)} className={cn(tombolGaris, "mr-1 px-3 py-1.5")}>
                      Hapus logo
                    </button>
                  )}
                  <button type="button" aria-label={`Naikkan ${nama}`} disabled={i === 0} onClick={() => geser(i, i - 1)} className={ikon}>
                    <ArrowUp aria-hidden className="size-4" />
                  </button>
                  <button type="button" aria-label={`Turunkan ${nama}`} disabled={i === daftar.length - 1} onClick={() => geser(i, i + 1)} className={ikon}>
                    <ArrowDown aria-hidden className="size-4" />
                  </button>
                  <button type="button" aria-label={`Hapus ${nama} dari daftar`} onClick={() => ganti(daftar.filter((n) => n !== nama))} className={ikon}>
                    <X aria-hidden className="size-4" />
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      <div className="mt-3 flex items-end gap-2">
        <input
          value={ketikan}
          maxLength={200}
          aria-label={`Tambah ke ${label}`}
          placeholder="Ketik nama, misalnya Laravel"
          onChange={(e) => {
            setKetikan(e.target.value)
            kirim(daftar, e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return
            e.preventDefault()
            tambah()
          }}
          className={cn(kolom, "mt-0 min-w-0 flex-1")}
        />
        <button type="button" onClick={tambah} className={cn(tombolGaris, "min-h-11 shrink-0")}>
          Tambah
        </button>
      </div>
      {(proses || hasil) && (
        <p role={hasil && !hasil.ok ? "alert" : "status"} className={cn("mt-2", hasil && !hasil.ok && "text-primary")}>
          {proses ? "Menyimpan logo..." : hasil?.pesan}
        </p>
      )}
    </fieldset>
  )
}
