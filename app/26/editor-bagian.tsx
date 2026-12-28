"use client"

import { ArrowDown, ArrowUp, Trash2 } from "lucide-react"
import { createContext, useContext, useEffect, useState, useTransition } from "react"
import { FONT, FONT_TULISAN } from "@/content/font"
import type { DuaBahasa, IsiSitus } from "@/content/isi"
import { KELOMPOK_GRAFIS, SKEMA, type KelompokGrafis, type Kolom, type RujukanBerkas, type Skema } from "@/lib/skema-isi"
import { cn } from "@/lib/utils"
import { simpanIsi, type Hasil } from "./actions"
import { isiKartu, kolom, tombol, tombolGaris } from "./gaya"
import { IsianTeknologi } from "./isian-teknologi"
import { useKonfirmasi } from "./konfirmasi"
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

/** Seluruh isian formulirnya, untuk kolom yang pilihannya diambil dari daftar lain. */
const SemuaIsian = createContext<Isian>({})

/** Alamat gambar pertama di satu baris daftar, untuk pratinjau kecil di judulnya. */
function gambarButir(skema: Skema, isi: Isian): string {
  const nama = Object.keys(skema).find((n) => skema[n].jenis === "foto" || skema[n].jenis === "gambar")
  const v = nama && isi[nama]
  if (!v) return ""
  return berkasBaru(v) ? v.url : typeof v === "string" ? v : (v as Foto).src
}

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
      const kecil = await perkecil(file, k.jenis === "foto" ? 1400 : k.jenis === "gambar" ? (k.lebar ?? 256) : 256)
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
              k.jenis === "foto" || (k.jenis === "gambar" && k.lebar)
                ? "h-40 rounded-lg border object-contain"
                : "size-11 shrink-0 object-contain"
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
          const sub = k.sub && judulButir(b.isi[k.sub])
          const gambar = gambarButir(k.butir, b.isi)
          return (
            <li key={b.kunci} className="rounded-xl border">
              <details open={b.baru}>
                <summary className="cursor-pointer px-4 py-3 text-base font-medium">
                  <span className="ml-1 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-3 align-middle">
                    {gambar && (
                      // eslint-disable-next-line @next/next/no-img-element -- bisa berupa file yang belum diupload
                      <img src={gambar} alt="" loading="lazy" className={cn(isiKartu, "size-10 shrink-0 rounded-lg object-contain")} />
                    )}
                    <span className="min-w-0">
                      {judul}
                      {sub && <span className="block text-sm font-normal text-muted-foreground">{sub}</span>}
                    </span>
                  </span>
                </summary>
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

/** Dropdown teks siap pakai untuk dua bahasa sekaligus. "Lainnya" membuka isian biasa di `children`. */
function PilihTeks({
  label,
  petunjuk,
  pilihan,
  nilai,
  ubah,
  children,
}: {
  label: string
  petunjuk?: string
  pilihan: DuaBahasa[]
  nilai: DuaBahasa
  ubah: (v: DuaBahasa) => void
  children: React.ReactNode
}) {
  // Inggris yang kosong berarti sama dengan Indonesia.
  const cocok = pilihan.findIndex((p) => p.id === nilai.id && p.en === (nilai.en || nilai.id))
  const [tulis, setTulis] = useState(false)
  const sendiri = tulis || cocok < 0

  return (
    <div className="space-y-3">
      <label className="block text-sm">
        {label}
        <select
          value={sendiri ? "sendiri" : cocok}
          onChange={(e) => {
            const p = pilihan[Number(e.target.value)]
            setTulis(!p)
            if (p) ubah(p)
          }}
          className={`${kolom} cursor-pointer`}
        >
          {pilihan.map((p, i) => (
            <option key={i} value={i} className="bg-background text-foreground">
              {p.id === p.en ? p.id : `${p.id} / ${p.en}`}
            </option>
          ))}
          <option value="sendiri" className="bg-background text-foreground">
            Lainnya (tulis sendiri)
          </option>
        </select>
        {!sendiri && petunjuk && <span className="mt-1 block text-muted-foreground">{petunjuk}</span>}
      </label>
      {sendiri && children}
    </div>
  )
}

function KolomIsian({ k, nilai, ubah }: { k: Kolom; nilai: unknown; ubah: (v: unknown) => void }) {
  const semua = useContext(SemuaIsian)
  switch (k.jenis) {
    case "daftar":
      return <DaftarButir k={k} nilai={nilai as Butir[]} ubah={ubah} />
    case "gambar":
    case "foto":
    case "pdf":
      return <PilihBerkas k={k} nilai={nilai} ubah={ubah} />
    case "font":
      if (k.tulisan)
        return (
          <label className="block text-sm">
            {k.label}
            <select
              value={nilai as string}
              onChange={(e) => ubah(e.target.value)}
              // Pilihannya langsung terlihat dengan fontnya sendiri.
              style={nilai ? { fontFamily: `var(--font-${nilai})` } : undefined}
              className={`${kolom} cursor-pointer`}
            >
              {FONT_TULISAN.map((f) => (
                <option key={f.id} value={f.id} className="bg-background text-foreground">
                  {f.nama}
                </option>
              ))}
            </select>
          </label>
        )
      return (
        <fieldset className="min-w-0 text-sm">
          <legend>{k.label}</legend>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FONT.map((f) => (
              <label
                key={f.id}
                style={{ fontFamily: `var(--font-${f.id})` }}
                className="flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors hover:border-foreground/40 has-checked:border-primary has-checked:bg-primary/10"
              >
                <input
                  type="radio"
                  name="font"
                  value={f.id}
                  checked={nilai === f.id}
                  onChange={() => ubah(f.id)}
                  className="mt-1.5 size-4 shrink-0 accent-primary"
                />
                <span className="min-w-0">
                  <span className="block text-xl font-semibold tracking-tight">{f.nama}</span>
                  <span className="mt-1 block text-muted-foreground">Hai, saya Ilyas. Seorang UI/UX Designer dan Web Developer.</span>
                </span>
              </label>
            ))}
          </div>
          <Petunjuk k={k} />
        </fieldset>
      )
    case "kata":
      return <IsianTeknologi label={k.label} nilai={nilai as string} maks={k.maks} ubah={ubah} />
    case "centang":
      if (k.saklar)
        return (
          <div className="border-t pt-6 text-sm">
            <label className="flex cursor-pointer items-center gap-3 text-lg font-medium">
              <input
                type="checkbox"
                role="switch"
                checked={nilai as boolean}
                onChange={(e) => ubah(e.target.checked)}
                className="h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground/40 p-0.5 transition-colors before:block before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-primary checked:before:translate-x-5 motion-reduce:before:transition-none"
              />
              {k.label}
              <span aria-hidden className="text-sm font-normal text-muted-foreground">
                {nilai ? "On" : "Off"}
              </span>
            </label>
            <Petunjuk k={k} />
          </div>
        )
      return (
        <div className="text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={nilai as boolean}
              onChange={(e) => ubah(e.target.checked)}
              className="size-4 accent-primary"
            />
            {k.label}
          </label>
          <Petunjuk k={k} />
        </div>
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
    return <input type={k.jenis === "tautan" && !k.video ? "url" : k.jenis === "email" ? "email" : "text"} {...atribut} />
  }

  if (k.jenis === "teks" && k.dua) {
    const { id, en } = nilai as DuaBahasa
    const isiannya = (
      <div className="text-sm">
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          <label>
            {k.label} (Indonesia)
            {isian(id, (v) => ubah({ id: v, en }))}
          </label>
          <label>
            {k.label} (Inggris)
            {isian(en, (v) => ubah({ id, en: v }), id && !baris ? id : "Kosongkan kalau sama dengan Indonesia")}
          </label>
        </div>
        <Petunjuk k={k} />
      </div>
    )
    const pilihan = k.pilihDari
      ? (semua[k.pilihDari] as Butir[])
          .map((b) => b.isi.nama as DuaBahasa)
          .filter((n) => n.id)
          .map((n) => ({ id: n.id, en: n.en || n.id }))
      : k.pilihan
    if (!pilihan) return isiannya
    return (
      <PilihTeks label={k.label} petunjuk={k.petunjuk} pilihan={pilihan} nilai={{ id, en }} ubah={ubah}>
        {isiannya}
      </PilihTeks>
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

/** `hanya`: nama kolom yang ditampilkan. Tanpa itu, semuanya. */
function Isi({ skema, isian, ubah, hanya }: { skema: Skema; isian: Isian; ubah: (v: Isian) => void; hanya?: readonly string[] }) {
  const tampil = Object.entries(skema).filter(
    ([nama, k]) => (!hanya || hanya.includes(nama)) && (!k.saat || isian[k.saat.kolom] === k.saat.nilai),
  )
  return tampil.map(([nama, k]) => (
    <KolomIsian key={nama} k={k} nilai={isian[nama]} ubah={(v) => ubah({ ...isian, [nama]: v })} />
  ))
}

/** Bagian halaman Graphic Designer yang sedang dibuka di formulirnya. */
type Kelompok = { buka: KelompokGrafis; setBuka: (id: KelompokGrafis) => void }

function Formulir({
  bagian,
  kelompok,
  nilai,
  hasil,
  setHasil,
}: {
  bagian: keyof IsiSitus
  kelompok?: Kelompok
  nilai: Isian
  hasil: Hasil
  setHasil: (h: Hasil) => void
}) {
  const { skema, nama, pesan } = SKEMA[bagian]
  const [isian, setIsian] = useState(() => keIsian(skema, nilai))
  const [berubah, setBerubah] = useState(false)
  const [proses, mulai] = useTransition()
  const tanya = useKonfirmasi()
  const terbuka = kelompok && KELOMPOK_GRAFIS.find((g) => g.id === kelompok.buka)

  useEffect(() => {
    if (!berubah) return
    const tahan = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", tahan)
    return () => window.removeEventListener("beforeunload", tahan)
  }, [berubah])

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault()
    const berkas: Blob[] = []
    const form = new FormData()
    form.set("data", JSON.stringify(keKiriman(skema, isian, berkas)))
    berkas.forEach((b, i) => form.set(`berkas${i}`, b, `berkas${i}`))
    if (berkas.reduce((n, b) => n + b.size, 0) > MAKS_KIRIM) {
      setHasil({ ok: false, pesan: "File yang dipilih terlalu besar kalau dikirim sekaligus. Simpan satu per satu." })
      return
    }
    const setuju = await tanya({
      judul: `Simpan ${nama}?`,
      pesan: "Perubahannya langsung tampil di situs.",
      ya: "Ya, simpan",
    })
    if (!setuju) return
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
      {kelompok && (
        <div role="group" aria-label="Bagian halaman" className="flex flex-wrap gap-2 border-b pb-5">
          {KELOMPOK_GRAFIS.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={g.id === kelompok.buka}
              onClick={() => kelompok.setBuka(g.id)}
              className={cn(
                "min-h-10 cursor-pointer rounded-full px-4 text-sm font-bold transition-colors",
                g.id === kelompok.buka ? "bg-primary text-primary-foreground" : cn(isiKartu, "hover:text-primary"),
              )}
            >
              {g.nama}
            </button>
          ))}
        </div>
      )}
      {terbuka && "pesan" in terbuka && <p className="text-sm text-muted-foreground">{terbuka.pesan}</p>}
      <SemuaIsian value={isian}>
      <fieldset disabled={proses} className="min-w-0 space-y-6">
        <Isi
          hanya={terbuka?.kolom}
          skema={skema}
          isian={isian}
          ubah={(v) => {
            setIsian(v)
            setBerubah(true)
            setHasil(null)
          }}
        />
      </fieldset>
      </SemuaIsian>
      <div className={cn(
          "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border bg-background p-3 dark:bg-muted",
          // Menempel hanya kalau ada yang perlu disimpan, supaya tidak menutupi isian.
          berubah && "sticky bottom-4 max-lg:bottom-28",
        )}>
        <button disabled={proses} className={tombol}>
          {proses ? "Menyimpan..." : "Simpan"}
        </button>
        <p role={hasil && !hasil.ok ? "alert" : "status"} className={hasil && !hasil.ok ? "text-sm text-primary" : "text-sm"}>
          {hasil?.pesan ?? (berubah && !proses ? "Ada yang belum disimpan." : "")}
        </p>
      </div>
    </form>
  )
}

/** Formulir satu bagian. Diisi ulang dari server begitu data tersimpannya berubah. */
export function EditorBagian({ bagian, nilai, kelompok }: { bagian: keyof IsiSitus; nilai: IsiSitus[keyof IsiSitus]; kelompok?: Kelompok }) {
  const [hasil, setHasil] = useState<Hasil>(null)
  return (
    <Formulir key={JSON.stringify(nilai)} bagian={bagian} kelompok={kelompok} nilai={nilai} hasil={hasil} setHasil={setHasil} />
  )
}
