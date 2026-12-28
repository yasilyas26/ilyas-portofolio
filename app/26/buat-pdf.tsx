"use client"

import { FileDown } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { IsiSitus } from "@/content/isi"
import type { Locale } from "@/content/site"
import { alamatGrafis } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { isiKartu, kartu, tombol, tombolGaris } from "./gaya"
import { LembarPdf } from "./lembar-pdf"
import type { Tab } from "./menu"

type Letak = "besar" | "kumpulan" | "tidak"
const LETAK: { id: Letak; nama: string }[] = [
  { id: "besar", nama: "Satu halaman" },
  { id: "kumpulan", nama: "Kumpulan" },
  { id: "tidak", nama: "Tidak masuk" },
]
/** Karya teratas yang awalnya mendapat satu halaman sendiri. */
const BESAR_AWAL = 6

/** Browser menyimpan WebP dan PNG utuh di PDF, jadi ukurannya bisa puluhan MB. JPEG tetap kecil. */
async function keJpeg(src: string, potret: boolean) {
  const balasan = await fetch(src)
  if (!balasan.ok) throw new Error("Gambar tidak ditemukan")
  const bitmap = await createImageBitmap(await balasan.blob())
  const skala = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height))
  const kanvas = document.createElement("canvas")
  kanvas.width = Math.round(bitmap.width * skala)
  kanvas.height = Math.round(bitmap.height * skala)
  const ctx = kanvas.getContext("2d")!
  // JPEG tidak bisa transparan. Foto diri mendapat latar ungu seperti di situs.
  const latar = ctx.createLinearGradient(0, 0, 0, kanvas.height)
  latar.addColorStop(0, potret ? "#a78bfa" : "#ffffff")
  latar.addColorStop(1, potret ? "#5b32d6" : "#ffffff")
  ctx.fillStyle = latar
  ctx.fillRect(0, 0, kanvas.width, kanvas.height)
  ctx.drawImage(bitmap, 0, 0, kanvas.width, kanvas.height)
  bitmap.close()
  const hasil = await new Promise<Blob | null>((ok) => kanvas.toBlob(ok, "image/jpeg", 0.9))
  if (!hasil) throw new Error("Gambar gagal diproses")
  return URL.createObjectURL(hasil)
}

function Pilihan<T extends string>({ label, daftar, nilai, ubah }: { label: string; daftar: { id: T; nama: string }[]; nilai: T; ubah: (v: T) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium">{label}</legend>
      <div className={cn(isiKartu, "mt-1.5 flex rounded-full p-1")}>
        {daftar.map((d) => (
          <label
            key={d.id}
            className="flex min-h-9 flex-1 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input type="radio" name={label} checked={nilai === d.id} onChange={() => ubah(d.id)} className="sr-only" />
            {d.nama}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Menyusun PDF portofolio Graphic Designer dari isi situs, lalu menyimpannya lewat dialog cetak browser. */
export function BuatPdf({ isi, situs, aktif, onBuka }: { isi: IsiSitus; situs: string; aktif: boolean; onBuka: (tab: Tab) => void }) {
  const { karya, nama } = isi.grafis
  const foto = isi.beranda.foto.src
  const [lang, setLang] = useState<Locale>("id")
  const [tema, setTema] = useState<"terang" | "gelap">("terang")
  const [pilihan, setPilihan] = useState<Record<string, Letak>>({})
  const [gambar, setGambar] = useState<Record<string, string>>({})
  const selesai = useRef(new Set<string>())

  // Dipisah baris, supaya efeknya hanya jalan lagi kalau gambarnya benar-benar berubah.
  const semua = [foto, ...karya.map((k) => k.gambar.src)].join("\n")
  useEffect(() => {
    if (!aktif) return
    let batal = false
    const siapkan = async () => {
      // Satu per satu, supaya HP tidak kehabisan memori.
      for (const src of new Set(semua.split("\n"))) {
        if (batal) return
        if (selesai.current.has(src)) continue
        // Kalau gagal, pakai gambar aslinya.
        const url = await keJpeg(src, src === foto).catch(() => src)
        selesai.current.add(src)
        setGambar((lama) => ({ ...lama, [src]: url }))
      }
    }
    void siapkan()
    return () => {
      batal = true
    }
  }, [aktif, semua, foto])

  const siap = semua.split("\n").every((src) => gambar[src])
  const letak = (src: string, i: number) => pilihan[src] ?? (i < BESAR_AWAL ? "besar" : "kumpulan")
  const ambil = (l: Letak) => karya.filter((k, i) => letak(k.gambar.src, i) === l)
  const lembar = (
    <LembarPdf
      isi={isi}
      besar={ambil("besar")}
      kumpulan={ambil("kumpulan")}
      gambar={gambar}
      lang={lang}
      gelap={tema === "gelap"}
      situs={situs + alamatGrafis(lang)}
    />
  )

  const cetak = async () => {
    await Promise.all([...document.querySelectorAll<HTMLImageElement>(".cetak img")].map((g) => g.decode().catch(() => {})))
    // Judul halaman menjadi nama filenya.
    const judul = document.title
    document.title = `${lang === "id" ? "Portofolio" : "Portfolio"} Graphic Designer - ${nama}`
    window.addEventListener("afterprint", () => (document.title = judul), { once: true })
    window.print()
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Buat PDF</h2>
          <p className="mt-1 max-w-prose text-muted-foreground">
            Di jendela yang terbuka, pilih <b>Simpan sebagai PDF</b>, lalu simpan.
          </p>
        </div>
        <button type="button" disabled={!siap} onClick={cetak} className={cn(tombol, "flex items-center gap-2")}>
          <FileDown aria-hidden className="size-4" />
          {siap ? "Buat PDF" : "Menyiapkan gambar..."}
        </button>
      </header>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <div className={cn(kartu, "space-y-5 p-4 sm:p-5")}>
          <Pilihan label="Bahasa" nilai={lang} ubah={setLang} daftar={[{ id: "id", nama: "Indonesia" }, { id: "en", nama: "Inggris" }]} />
          <Pilihan label="Warna" nilai={tema} ubah={setTema} daftar={[{ id: "terang", nama: "Terang" }, { id: "gelap", nama: "Gelap" }]} />
          <div>
            <h3 className="font-semibold">Karya</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Karya dikelompokkan menurut tempatnya, dan tiap tempat punya warna latar sendiri. Tempat, peran, dan tujuannya diisi di menu Halaman.
            </p>
            <ul className="mt-3 divide-y">
              {karya.map((k, i) => (
                <li key={k.gambar.src} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- gambar yang sama dengan pratinjau */}
                  <img src={gambar[k.gambar.src] ?? k.gambar.src} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                  <label className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-medium">{k.nama.id}</span>
                    <select
                      value={letak(k.gambar.src, i)}
                      onChange={(e) => setPilihan({ ...pilihan, [k.gambar.src]: e.target.value as Letak })}
                      className={cn(isiKartu, "mt-1 h-10 w-full cursor-pointer rounded-xl border px-3 text-base sm:text-sm")}
                    >
                      {LETAK.map((l) => (
                        <option key={l.id} value={l.id} className="bg-background text-foreground">
                          {l.nama}
                        </option>
                      ))}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onBuka("grafis")} className={cn(tombolGaris, "mt-2 min-h-11")}>
              Tambah atau edit karya
            </button>
          </div>
        </div>
        <div className="space-y-4" aria-label="Pratinjau PDF" role="group">
          {aktif && lembar}
        </div>
      </div>

      {/* Hanya terlihat saat dicetak, dan menggantikan seluruh isi panel. Lihat .cetak di globals.css. */}
      {aktif &&
        siap &&
        createPortal(
          <div className="cetak">
            <style>{"@page { size: 13.333in 7.5in; margin: 0 }"}</style>
            {lembar}
          </div>,
          document.body,
        )}
    </div>
  )
}
