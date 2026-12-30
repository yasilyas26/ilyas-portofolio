"use client"

import { ArrowDown, ArrowUp, ImagePlus, X } from "lucide-react"
import { useEffect, useRef } from "react"
import { MAKS_GALERI, MAKS_JUDUL_GALERI, MAKS_KET_GALERI, TEMPAT_GAMBAR, type Proyek, type TempatGambar } from "@/content/proyek"
import { cn } from "@/lib/utils"
import { isiKartu, kolom, tombolGaris } from "./gaya"
import { perkecil } from "./perkecil"

/** berkas hanya ada di gambar yang belum disimpan. src-nya alamat sementara di browser. */
type ItemGaleri = {
  src: string
  width: number
  height: number
  id: string
  en: string
  judulId: string
  judulEn: string
  tempat: TempatGambar
  berkas?: Blob
}

export const dariProyek = (proyek?: Proyek): ItemGaleri[] =>
  (proyek?.galeri ?? []).map(({ ket, judul, tempat, ...g }) => ({
    ...g,
    id: ket.id,
    en: ket.en === ket.id ? "" : ket.en,
    judulId: judul?.id ?? "",
    judulEn: !judul || judul.en === judul.id ? "" : judul.en,
    tempat: tempat ?? "layar",
  }))

const TEMPAT: Record<TempatGambar, { nama: string; petunjuk: string }> = {
  keputusan: { nama: "Keputusan utama", petunjuk: "Sekitar tiga keputusan desain. Judulnya keputusannya, keterangannya alasannya." },
  proses: { nama: "Proses", petunjuk: "Riset, persona, user flow, wireframe, sampai uji coba." },
  layar: { nama: "Tampilan", petunjuk: "Layar yang sudah jadi." },
}

const tombolIkon = "grid size-11 cursor-pointer place-items-center rounded-full border transition-colors hover:bg-foreground/10 disabled:cursor-default disabled:opacity-40"

export function IsianGaleri({
  uiux,
  isi,
  ubah,
  sibuk,
  setSibuk,
  setGalat,
}: {
  /** Gambarnya dibagi menurut tempatnya di case study UI/UX. */
  uiux: boolean
  isi: ItemGaleri[]
  ubah: React.Dispatch<React.SetStateAction<ItemGaleri[]>>
  sibuk: boolean
  setSibuk: (sibuk: boolean) => void
  setGalat: (pesan: string) => void
}) {
  const sementara = useRef(new Set<string>())
  useEffect(() => {
    const alamat = sementara.current
    return () => alamat.forEach((a) => URL.revokeObjectURL(a))
  }, [])

  const tambah = async (files: File[], tempat: TempatGambar) => {
    const sisa = MAKS_GALERI - isi.length
    setGalat(files.length > sisa ? `Galeri maksimal ${MAKS_GALERI} gambar, jadi tidak semuanya ditambahkan.` : "")
    setSibuk(true)
    for (const file of files.slice(0, sisa)) {
      try {
        // Tangkapan layar satu halaman penuh bisa sangat panjang, jadi tingginya dilonggarkan.
        const berkas = await perkecil(file, 1600, 5000)
        const bitmap = await createImageBitmap(berkas)
        const { width, height } = bitmap
        bitmap.close()
        const src = URL.createObjectURL(berkas)
        sementara.current.add(src)
        ubah((g) => [...g, { src, width, height, id: "", en: "", judulId: "", judulEn: "", tempat, berkas }])
      } catch {
        setGalat(`${file.name} tidak bisa dibaca. Pakai JPG, PNG, atau WebP.`)
      }
    }
    setSibuk(false)
  }

  const tukar = (a: string, b: string) =>
    ubah((g) => {
      const baru = [...g]
      const [i, j] = [a, b].map((src) => g.findIndex((x) => x.src === src))
      ;[baru[i], baru[j]] = [baru[j], baru[i]]
      return baru
    })
  const tulis = (src: string, isian: Partial<ItemGaleri>) => ubah((g) => g.map((x) => (x.src === src ? { ...x, ...isian } : x)))

  const kelompok = (gambar: ItemGaleri[], tempat: TempatGambar) => (
    <>
      {gambar.length > 0 && (
        <ol className="mt-3 space-y-3">
          {gambar.map((g, i) => (
            <li key={g.src} className={cn(isiKartu, "flex flex-col gap-3 rounded-2xl p-3 sm:flex-row")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- bisa berupa file lokal */}
              <img src={g.src} alt={`Gambar ${i + 1}`} className="h-40 w-full rounded-lg border object-contain sm:w-44 sm:shrink-0" />
              <div className="min-w-0 flex-1">
                {uiux && (
                  <select
                    aria-label={`Tempat gambar ${i + 1}`}
                    value={g.tempat}
                    onChange={(e) => tulis(g.src, { tempat: e.target.value as TempatGambar })}
                    className={cn(kolom, "bg-background dark:bg-muted")}
                  >
                    {TEMPAT_GAMBAR.map((t) => (
                      <option key={t} value={t}>
                        {TEMPAT[t].nama}
                      </option>
                    ))}
                  </select>
                )}
                {uiux &&
                  g.tempat !== "layar" &&
                  (["judulId", "judulEn"] as const).map((b) => (
                    <input
                      key={b}
                      aria-label={`Judul gambar ${i + 1} (${b === "judulId" ? "Indonesia" : "Inggris"})`}
                      placeholder={b === "judulId" ? "Judul" : "Judul bahasa Inggris"}
                      maxLength={MAKS_JUDUL_GALERI}
                      value={g[b]}
                      onChange={(e) => tulis(g.src, { [b]: e.target.value })}
                      className={cn(kolom, "bg-background dark:bg-muted")}
                    />
                  ))}
                {(["id", "en"] as const).map((b) => (
                  <textarea
                    key={b}
                    rows={2}
                    aria-label={`Keterangan gambar ${i + 1} (${b === "id" ? "Indonesia" : "Inggris"})`}
                    placeholder={b === "id" ? "Keterangan, boleh kosong" : "Keterangan bahasa Inggris"}
                    maxLength={MAKS_KET_GALERI}
                    value={g[b]}
                    onChange={(e) => tulis(g.src, { [b]: e.target.value })}
                    className={cn(kolom, "bg-background dark:bg-muted")}
                  />
                ))}
                <div className="mt-3 flex gap-2">
                  <button type="button" aria-label={`Naikkan gambar ${i + 1}`} disabled={i === 0} onClick={() => tukar(g.src, gambar[i - 1].src)} className={tombolIkon}>
                    <ArrowUp aria-hidden className="size-4" />
                  </button>
                  <button type="button" aria-label={`Turunkan gambar ${i + 1}`} disabled={i === gambar.length - 1} onClick={() => tukar(g.src, gambar[i + 1].src)} className={tombolIkon}>
                    <ArrowDown aria-hidden className="size-4" />
                  </button>
                  <button type="button" aria-label={`Hapus gambar ${i + 1}`} onClick={() => ubah((s) => s.filter((x) => x.src !== g.src))} className={cn(tombolIkon, "ml-auto hover:text-primary")}>
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      {isi.length < MAKS_GALERI && (
        <label className={cn(tombolGaris, "mt-3 inline-flex min-h-11 items-center gap-2 focus-within:outline-2 focus-within:outline-primary")}>
          <ImagePlus aria-hidden className="size-4" />
          {sibuk ? "Memproses gambar..." : "Tambah gambar"}
          <input
            type="file"
            multiple
            disabled={sibuk}
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const files = [...(e.target.files ?? [])]
              // Supaya file yang sama bisa dipilih lagi.
              e.target.value = ""
              if (files.length) void tambah(files, tempat)
            }}
          />
        </label>
      )}
    </>
  )

  if (uiux)
    return (
      <div className="space-y-6 text-sm">
        <p className="text-muted-foreground">Gambar untuk ketiga bagian di bawah ini maksimal {MAKS_GALERI}.</p>
        {TEMPAT_GAMBAR.map((t) => (
          <fieldset key={t}>
            <legend>{TEMPAT[t].nama}</legend>
            <p className="mt-1 text-muted-foreground">{TEMPAT[t].petunjuk}</p>
            {kelompok(isi.filter((g) => g.tempat === t), t)}
          </fieldset>
        ))}
      </div>
    )

  return (
    <fieldset className="text-sm">
      <legend>Galeri</legend>
      <p className="mt-1 text-muted-foreground">
        Gambar proses dan hasil, misalnya wireframe, alur, atau layar jadi. Tampil di bawah cerita, maksimal {MAKS_GALERI}.
      </p>
      {kelompok(isi, "layar")}
    </fieldset>
  )
}
