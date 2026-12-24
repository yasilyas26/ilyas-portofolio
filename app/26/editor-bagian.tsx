"use client"

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { useEffect, useState, useTransition } from "react"
import type { DuaBahasa, IsiSitus } from "@/content/isi"
import { SKEMA, type Kolom, type RujukanBerkas, type Skema } from "@/lib/skema-isi"
import { simpanIsi, type Hasil } from "./actions"
import { kolom, tombol, tombolGaris } from "./gaya"
import { perkecil } from "./perkecil"

// Batas permintaan di next.config.ts 4 MB, sisakan ruang untuk teksnya.
const MAKS_KIRIM = 3.8 * 1024 * 1024
const MAKS_CV = 3 * 1024 * 1024

/** File yang baru dipilih dan belum disimpan. */
type BerkasBaru = { file: Blob; url: string; nama: string; width?: number; height?: number }
type Foto = IsiSitus["beranda"]["foto"]
type Isian = Record<string, unknown>
type Butir = { kunci: number; isi: Isian; baru?: boolean }

let nomorKunci = 0
const berkasBaru = (v: unknown): v is BerkasBaru => Boolean(v && typeof v === "object" && "file" in v)

/** Nilai tersimpan jadi nilai formulir. Tanpa nilai, hasilnya isian kosong. */
function keIsian(skema: Skema, nilai: Isian = {}): Isian {
  return Object.fromEntries(
    Object.entries(skema).map(([nama, k]) => {
      const v = nilai[nama]
      switch (k.jenis) {
        case "teks": {
          if (!k.dua) return [nama, v ?? ""]
          const { id = "", en = "" } = (v ?? {}) as Partial<DuaBahasa>
          // Yang sama dikosongkan, supaya ikut berubah saat teks Indonesianya diganti.
          return [nama, { id, en: en === id ? "" : en }]
        }
        case "kata":
          return [nama, ((v ?? []) as string[]).join(", ")]
        case "centang":
          return [nama, v === true]
        case "daftar":
          return [
            nama,
            ((v ?? []) as Isian[]).map((b): Butir => ({ kunci: nomorKunci++, isi: keIsian(k.butir, b) })),
          ]
        default:
          return [nama, v ?? ""]
      }
    }),
  )
}

/** Kebalikan keIsian: file baru dipisah ke `berkas`, dan di datanya diganti nomor. */
function keKiriman(skema: Skema, isian: Isian, berkas: Blob[]): Isian {
  return Object.fromEntries(
    Object.entries(skema).map(([nama, k]) => {
      const v = isian[nama]
      if (k.jenis === "daftar")
        return [nama, (v as Butir[]).map((b) => keKiriman(k.butir, b.isi, berkas))]
      if (!berkasBaru(v)) return [nama, v]
      const rujukan: RujukanBerkas = { berkas: berkas.push(v.file) - 1, width: v.width, height: v.height }
      return [nama, rujukan]
    }),
  )
}

const judulButir = (v: unknown) => (typeof v === "string" ? v : ((v as DuaBahasa)?.id ?? ""))

function Petunjuk({ k }: { k: Kolom }) {
  return k.petunjuk ? <span className="mt-1 block text-muted-foreground">{k.petunjuk}</span> : null
}

function PilihBerkas({ k, nilai, ubah }: { k: Kolom; nilai: unknown; ubah: (v: unknown) => void }) {
  const [galat, setGalat] = useState("")
  const pdf = k.jenis === "pdf"
  const baru = berkasBaru(nilai) ? nilai : null
  const alamat = baru?.url ?? (k.jenis === "foto" ? (nilai as Foto).src : (nilai as string))

  const pilih = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return
    setGalat("")
    try {
      if (pdf) {
        if (file.size > MAKS_CV) {
          setGalat("File terlalu besar. Maksimal 3 MB.")
          return
        }
        ubah({ file, url: URL.createObjectURL(file), nama: file.name } satisfies BerkasBaru)
        return
      }
      const kecil = await perkecil(file, k.jenis === "foto" ? 1400 : 256)
      const { width, height } = await createImageBitmap(kecil)
      ubah({ file: kecil, url: URL.createObjectURL(kecil), nama: file.name, width, height } satisfies BerkasBaru)
    } catch {
      setGalat("Gambar tidak bisa dibaca. Pakai JPG, PNG, atau WebP.")
    } finally {
      // Supaya file yang sama bisa dipilih lagi setelah dihapus.
      input.value = ""
    }
  }

  return (
    <div className="text-sm">
      {k.label}
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {alamat && !pdf && (
          // eslint-disable-next-line @next/next/no-img-element -- pratinjau file lokal
          <img
            src={alamat}
            alt="Pratinjau"
            className={
              k.jenis === "foto" ? "h-40 rounded-lg border object-contain" : "size-11 shrink-0 object-contain"
            }
          />
        )}
        {alamat && pdf && (
          <a href={alamat} target="_blank" className="underline underline-offset-4">
            {baru?.nama ?? "Lihat CV sekarang"}
          </a>
        )}
        <label className={`${tombolGaris} relative focus-within:outline-2 focus-within:outline-primary`}>
          {alamat ? "Ganti" : "Pilih file"}
          <input
            type="file"
            aria-label={k.label}
            accept={pdf ? "application/pdf" : "image/jpeg,image/png,image/webp"}
            onChange={pilih}
            className="sr-only"
          />
        </label>
        {alamat && !k.wajib && (
          <button type="button" onClick={() => ubah("")} className={tombolGaris}>
            Hapus
          </button>
        )}
      </div>
      <Petunjuk k={k} />
      {galat && (
        <p role="alert" className="mt-2 text-primary">
          {galat}
        </p>
      )}
    </div>
  )
}

function DaftarButir({
  k,
  nilai,
  ubah,
}: {
  k: Extract<Kolom, { jenis: "daftar" }>
  nilai: Butir[]
  ubah: (v: Butir[]) => void
}) {
  const geser = (dari: number, ke: number) => {
    const salinan = [...nilai]
    salinan.splice(ke, 0, ...salinan.splice(dari, 1))
    ubah(salinan)
  }
  const ikon =
    "grid size-9 cursor-pointer place-items-center rounded-full border transition-colors hover:bg-muted disabled:cursor-default disabled:opacity-40"

  return (
    <fieldset className="text-sm">
      <legend className="w-full border-b pb-2 text-base font-medium">{k.label}</legend>
      <Petunjuk k={k} />
      <ul className="mt-3 space-y-3">
        {nilai.map((b, i) => {
          const judul = judulButir(b.isi[k.judul]) || `Nomor ${i + 1}`
          return (
            <li key={b.kunci} className="rounded-xl border">
              <details open={b.baru}>
                <summary className="cursor-pointer px-4 py-3 text-base font-medium">{judul}</summary>
                <div className="space-y-5 px-4 pb-4">
                  <Isi
                    skema={k.butir}
                    isian={b.isi}
                    ubah={(isi) => ubah(nilai.map((x) => (x.kunci === b.kunci ? { ...x, isi } : x)))}
                  />
                  {!k.tetap && (
                    <div className="flex gap-2">
                      <button type="button" aria-label={`Naikkan ${judul}`} disabled={i === 0} onClick={() => geser(i, i - 1)} className={ikon}>
                        <ArrowUp aria-hidden className="size-4" />
                      </button>
                      <button type="button" aria-label={`Turunkan ${judul}`} disabled={i === nilai.length - 1} onClick={() => geser(i, i + 1)} className={ikon}>
                        <ArrowDown aria-hidden className="size-4" />
                      </button>
                      <button type="button" aria-label={`Hapus ${judul}`} onClick={() => ubah(nilai.filter((x) => x.kunci !== b.kunci))} className={ikon}>
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  )}
                </div>
              </details>
            </li>
          )
        })}
      </ul>
      {!k.tetap && nilai.length < k.maks && (
        <button
          type="button"
          onClick={() => {
            const isi = keIsian(k.butir)
            // Daftar di dalamnya, misalnya posisi, langsung diberi satu isian.
            for (const [nama, anak] of Object.entries(k.butir))
              if (anak.jenis === "daftar")
                isi[nama] = [{ kunci: nomorKunci++, isi: keIsian(anak.butir), baru: true }]
            ubah([...nilai, { kunci: nomorKunci++, isi, baru: true }])
          }}
          className={`${tombolGaris} mt-3`}
        >
          {k.tambah}
        </button>
      )}
    </fieldset>
  )
}

function KolomIsian({ k, nilai, ubah }: { k: Kolom; nilai: unknown; ubah: (v: unknown) => void }) {
  switch (k.jenis) {
    case "daftar":
      return <DaftarButir k={k} nilai={nilai as Butir[]} ubah={ubah} />
    case "gambar":
    case "foto":
    case "pdf":
      return <PilihBerkas k={k} nilai={nilai} ubah={ubah} />
    case "centang":
      return (
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={nilai as boolean}
            onChange={(e) => ubah(e.target.checked)}
            className="size-4 accent-primary"
          />
          {k.label}
        </label>
      )
  }

  const baris = k.jenis === "teks" ? k.baris : undefined
  const isian = (teks: string, ganti: (v: string) => void, placeholder?: string) => {
    const atribut = {
      value: teks,
      maxLength: "maks" in k ? k.maks : 500,
      placeholder,
      className: kolom,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => ganti(e.target.value),
    }
    if (baris) return <textarea rows={baris} {...atribut} />
    return <input type={k.jenis === "tautan" ? "url" : k.jenis === "email" ? "email" : "text"} {...atribut} />
  }

  if (k.jenis === "teks" && k.dua) {
    const { id, en } = nilai as DuaBahasa
    return (
      <div className="text-sm">
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <label>
            {k.label} (Indonesia)
            {isian(id, (v) => ubah({ id: v, en }))}
          </label>
          <label>
            {k.label} (Inggris)
            {isian(en, (v) => ubah({ id, en: v }), id && !baris ? id : "Sama dengan Indonesia")}
          </label>
        </div>
        <Petunjuk k={k} />
      </div>
    )
  }
  return (
    <label className="block text-sm">
      {k.label}
      {isian(nilai as string, ubah, k.jenis === "tautan" ? "https://" : undefined)}
      <Petunjuk k={k} />
    </label>
  )
}

function Isi({ skema, isian, ubah }: { skema: Skema; isian: Isian; ubah: (v: Isian) => void }) {
  return Object.entries(skema).map(([nama, k]) => (
    <KolomIsian key={nama} k={k} nilai={isian[nama]} ubah={(v) => ubah({ ...isian, [nama]: v })} />
  ))
}

function Formulir({
  bagian,
  nilai,
  hasil,
  setHasil,
}: {
  bagian: keyof IsiSitus
  nilai: Isian
  hasil: Hasil
  setHasil: (h: Hasil) => void
}) {
  const { skema, nama, pesan } = SKEMA[bagian]
  const [isian, setIsian] = useState(() => keIsian(skema, nilai))
  const [berubah, setBerubah] = useState(false)
  const [proses, mulai] = useTransition()

  useEffect(() => {
    if (!berubah) return
    const tahan = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", tahan)
    return () => window.removeEventListener("beforeunload", tahan)
  }, [berubah])

  const kirim = (e: React.FormEvent) => {
    e.preventDefault()
    const berkas: Blob[] = []
    const form = new FormData()
    form.set("data", JSON.stringify(keKiriman(skema, isian, berkas)))
    berkas.forEach((b, i) => form.set(`berkas${i}`, b, `berkas${i}`))
    if (berkas.reduce((n, b) => n + b.size, 0) > MAKS_KIRIM) {
      setHasil({ ok: false, pesan: "File barunya terlalu banyak. Simpan sebagian dulu." })
      return
    }
    setHasil(null)
    mulai(async () => {
      try {
        const h = await simpanIsi(bagian, form)
        setHasil(h)
        if (h?.ok) setBerubah(false)
      } catch {
        setHasil({ ok: false, pesan: "Koneksi ke server gagal. Coba lagi." })
      }
    })
  }

  return (
    // Diperiksa di server: isian wajib di dalam daftar yang tertutup tidak bisa ditunjuk browser.
    <form noValidate onSubmit={kirim} className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">{nama}</h2>
        <p className="mt-1 text-muted-foreground">{pesan}</p>
      </header>
      <fieldset disabled={proses} className="min-w-0 space-y-6">
        <Isi
          skema={skema}
          isian={isian}
          ubah={(v) => {
            setIsian(v)
            setBerubah(true)
            setHasil(null)
          }}
        />
      </fieldset>
      <div className="sticky bottom-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border bg-background p-3">
        <button disabled={proses} className={tombol}>
          {proses ? "Menyimpan..." : "Simpan"}
        </button>
        <p role={hasil && !hasil.ok ? "alert" : "status"} className={hasil && !hasil.ok ? "text-sm text-primary" : "text-sm"}>
          {hasil?.pesan ?? (berubah && !proses ? "Ada perubahan yang belum disimpan." : "")}
        </p>
      </div>
    </form>
  )
}

/** Formulir satu bagian. Diisi ulang dari server begitu data tersimpannya berubah. */
export function EditorBagian({ bagian, nilai }: { bagian: keyof IsiSitus; nilai: IsiSitus[keyof IsiSitus] }) {
  const [hasil, setHasil] = useState<Hasil>(null)
  return (
    <Formulir key={JSON.stringify(nilai)} bagian={bagian} nilai={nilai} hasil={hasil} setHasil={setHasil} />
  )
}
