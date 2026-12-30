"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState, useTransition } from "react"
import { KATEGORI, MAKS_TEKNOLOGI, STATUS, type BagianKasus, type Proyek } from "@/content/proyek"
import { dictionaries } from "@/content/site"
import { cn } from "@/lib/utils"
import { aturTampil, geserProyek, hapusProyek, simpan, type Hasil } from "./actions"
import { isiKartu, kartu, kolom, tombol, tombolGaris } from "./gaya"
import { dariProyek, IsianGaleri } from "./isian-galeri"
import { IsianTeknologi } from "./isian-teknologi"
import { useKonfirmasi } from "./konfirmasi"
import { perkecil } from "./perkecil"

/** Yang sama dengan Indonesia dikosongkan, supaya ikut berubah saat teks Indonesianya diganti. */
const inggris = (teks?: Proyek["ringkasan"]) => (teks && teks.en !== teks.id ? teks.en : "")

type Isian = { nama: "peran" | "konteks" | "cerita" | BagianKasus; label: string; petunjuk: string; maks: number; baris?: number }

const DETAIL: Isian[] = [
  { nama: "peran", label: "Peran", petunjuk: "Contoh: Web Developer", maks: 100 },
  { nama: "konteks", label: "Konteks", petunjuk: "Contoh: tugas kuliah, atau nama klien", maks: 150 },
]

const CERITA: Isian[] = [
  { nama: "cerita", label: "Cerita proyek", petunjuk: "Awali baris dengan ## untuk judul, misalnya ## Masalah. Awali dengan - untuk daftar. Judul yang umum di case study: Masalah, Riset, Solusi, Hasil, Pelajaran.", maks: 5000, baris: 10 },
]

// Urutannya sama dengan di halaman.
const KASUS: Isian[] = [
  { nama: "masalah", label: "Masalah", petunjuk: "Siapa yang kesulitan, dan apa kesulitannya. Satu paragraf cukup.", maks: 2000, baris: 4 },
  { nama: "bagianSaya", label: "Peran saya", petunjuk: "Apa saja yang kamu kerjakan sendiri, dan mana yang dikerjakan tim.", maks: 2000, baris: 4 },
  { nama: "keputusan", label: "Keputusan utama", petunjuk: "Satu baris satu keputusan, ditulis Judul: alasannya. Yang punya gambar cukup diisi di bagian gambar di bawah.", maks: 2000, baris: 5 },
  { nama: "proses", label: "Proses", petunjuk: "Satu baris satu langkah, ditulis Judul: penjelasannya. Yang punya gambar cukup diisi di bagian gambar di bawah.", maks: 2000, baris: 5 },
  { nama: "layar", label: "Tampilan", petunjuk: "Apa saja yang dirancang. Awali baris dengan - untuk daftar. Tampil di atas gambarnya.", maks: 2000, baris: 5 },
  { nama: "hasil", label: "Hasil", petunjuk: "Versi lengkapnya: apa yang terbukti, apa yang belum, dan langkah berikutnya. Awali baris dengan - untuk daftar.", maks: 2000, baris: 5 },
]

// Batas satu kali kirim ke server 4 MB, disisakan untuk teksnya.
const MAKS_KIRIM = 3.8 * 1024 * 1024

const petunjuk = "mt-1 block text-muted-foreground"

/** Menjalankan server action dari tombol, dengan pesan hasilnya. */
export function useAksi() {
  const [hasil, setHasil] = useState<Hasil>(null)
  const [proses, mulai] = useTransition()
  const jalankan = (aksi: () => Promise<Hasil>) =>
    mulai(async () => {
      try {
        setHasil(await aksi())
      } catch {
        setHasil({ ok: false, pesan: "Koneksi ke server gagal. Coba lagi." })
      }
    })
  return { hasil, setHasil, proses, jalankan }
}

/** Kolom Indonesia dan Inggris untuk tiap isian. */
function IsianTeks({ daftar, proyek }: { daftar: Isian[]; proyek?: Proyek }) {
  return daftar.map(({ nama, label, petunjuk: contoh, maks, baris }) => {
    const isi = nama === "peran" || nama === "konteks" || nama === "cerita" ? proyek?.[nama] : proyek?.kasus?.[nama]
    return (["id", "en"] as const).map((l) => {
      const atribut = {
        name: `${nama}${l === "id" ? "Id" : "En"}`,
        maxLength: maks,
        defaultValue: l === "id" ? isi?.id : inggris(isi),
        className: kolom,
      }
      return (
        <label key={nama + l} className="block text-sm">
          {label} ({l === "id" ? "Indonesia" : "Inggris"})
          <span className={petunjuk}>{l === "id" ? contoh : "Kalau kosong, teks Indonesianya yang dipakai."}</span>
          {baris ? <textarea rows={baris} {...atribut} /> : <input {...atribut} />}
        </label>
      )
    })
  })
}

function FormProyek({
  proyek,
  onSelesai,
  onBatal,
}: {
  proyek?: Proyek
  onSelesai: (hasil: Hasil) => void
  onBatal: () => void
}) {
  const [proses, mulai] = useTransition()
  const tanya = useKonfirmasi()
  const [galat, setGalat] = useState("")
  const [pratinjau, setPratinjau] = useState("")
  const [teknologi, setTeknologi] = useState(proyek?.teknologi.join(", ") ?? "")
  const [galeri, setGaleri] = useState(() => dariProyek(proyek))
  const [susunan, setSusunan] = useState(proyek?.susunan === "uiux" ? "uiux" : "")
  const [sibuk, setSibuk] = useState(false)
  const formulir = useRef<HTMLFormElement>(null)

  // Bisa dibuka dari dasbor, jadi formulirnya langsung dibawa ke layar.
  useEffect(() => {
    formulir.current?.scrollIntoView({ block: "start" })
  }, [])

  useEffect(() => () => URL.revokeObjectURL(pratinjau), [pratinjau])

  const kirim = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setGalat("")
    const setuju = await tanya({
      judul: proyek ? `Simpan perubahan ${proyek.nama}?` : "Tambah proyek ini?",
      pesan: proyek?.tampil === false ? "Proyek ini sedang disembunyikan, jadi belum terlihat di situs." : "Hasilnya langsung tampil di situs.",
      ya: proyek ? "Ya, simpan" : "Ya, tambah",
    })
    if (!setuju) return
    mulai(async () => {
      for (const [kolom, maks] of [["gambar", 1600], ["logo", 256]] as const) {
        const file = form.get(kolom)
        if (!(file instanceof File) || file.size === 0) continue
        try {
          form.set(kolom, await perkecil(file, maks), kolom)
        } catch {
          setGalat("Gambar atau logo tidak bisa dibaca. Pakai JPG, PNG, atau WebP.")
          return
        }
      }
      form.set("galeri", JSON.stringify(galeri.map(({ berkas, ...g }, i) => (berkas ? { ...g, berkas: i } : g))))
      galeri.forEach((g, i) => g.berkas && form.set(`galeri${i}`, g.berkas, "galeri"))
      const ukuran = [...form.values()].reduce((n, v) => n + (v instanceof File ? v.size : 0), 0)
      if (ukuran > MAKS_KIRIM) {
        setGalat("Gambar barunya terlalu banyak untuk sekali simpan. Hapus beberapa, simpan, lalu tambahkan sisanya.")
        return
      }
      try {
        const hasil = await simpan(null, form)
        if (hasil?.ok) onSelesai(hasil)
        else setGalat(hasil?.pesan ?? "Gagal menyimpan.")
      } catch {
        setGalat("Koneksi ke server gagal. Coba lagi.")
      }
    })
  }

  const gambar = pratinjau || proyek?.gambar

  return (
    <form ref={formulir} onSubmit={kirim} className={cn(kartu, "scroll-mt-24 space-y-5 p-5 sm:p-6")}>
      <h2 className="text-xl font-medium">{proyek ? `Edit ${proyek.nama}` : "Proyek baru"}</h2>
      <input type="hidden" name="id" value={proyek?.id ?? ""} />
      <label className="block text-sm">
        Gambar utama
        <span className={petunjuk}>Tampil di kartu dan halaman case study. Paling pas ukuran 1600 x 1000.</span>
        {gambar && (
          // eslint-disable-next-line @next/next/no-img-element -- pratinjau file lokal
          <img src={gambar} alt="Pratinjau" className="mt-2 aspect-[16/10] w-full rounded-lg border object-cover object-top" />
        )}
        <input
          name="gambar"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!proyek}
          onChange={(e) => {
            const file = e.target.files?.[0]
            setPratinjau(file ? URL.createObjectURL(file) : "")
          }}
          className={`${kolom} file:mr-3 file:rounded-full file:bg-muted file:px-3 file:py-1 file:text-sm`}
        />
      </label>
      <label className="block text-sm">
        Nama proyek
        <input name="nama" required maxLength={80} defaultValue={proyek?.nama} className={kolom} />
      </label>
      <label className="block text-sm">
        Logo proyek (opsional)
        <span className={petunjuk}>Paling bagus PNG tanpa latar.</span>
        <span className="flex items-center gap-3">
          {proyek?.logo && (
            // eslint-disable-next-line @next/next/no-img-element -- logo kecil di form
            <img src={proyek.logo} alt="Logo sekarang" className="mt-2 size-11 shrink-0 object-contain" />
          )}
          <input
            name="logo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={`${kolom} file:mr-3 file:rounded-full file:bg-muted file:px-3 file:py-1 file:text-sm`}
          />
        </span>
      </label>
      <div className="text-sm">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" name="deretan" defaultChecked={proyek?.deretan !== false} className="size-4 accent-primary" />
          Tampilkan logo di deretan logo beranda
        </label>
      </div>
      <label className="block text-sm">
        Link proyek
        <span className={petunjuk}>Dibuka lewat tombol di halaman case study. Bisa link situs atau prototipe Figma.</span>
        <input name="href" type="url" required maxLength={500} placeholder="https://" defaultValue={proyek?.href} className={kolom} />
      </label>
      <fieldset className="text-sm">
        <legend>Kategori</legend>
        <p className={petunjuk}>Boleh pilih lebih dari satu. Dipakai untuk menyaring di halaman semua proyek.</p>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {KATEGORI.map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-base">
              <input
                type="checkbox"
                name="kategori"
                value={k}
                defaultChecked={proyek?.kategori.includes(k)}
                className="size-4 accent-primary"
              />
              {k}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm">
        Status pengerjaan (opsional)
        <select name="status" defaultValue={proyek?.status ?? ""} className={kolom}>
          <option value="">Tidak ditampilkan</option>
          {STATUS.map((s) => (
            <option key={s} value={s}>
              {dictionaries.id.pilihanStatus[s]}
            </option>
          ))}
        </select>
        <span className={petunjuk}>Tampil di halaman case study, supaya pengunjung tahu proyeknya sudah jadi atau belum.</span>
      </label>
      <input type="hidden" name="teknologi" value={teknologi} />
      <IsianTeknologi label="Teknologi" nilai={teknologi} maks={MAKS_TEKNOLOGI} ubah={setTeknologi} />
      <label className="block text-sm">
        Deskripsi singkat (Indonesia)
        <span className={petunjuk}>Dua atau tiga kalimat. Tampil di kartu dan di samping gambar di halaman case study.</span>
        <textarea name="ringkasanId" required rows={3} maxLength={600} defaultValue={proyek?.ringkasan.id} className={kolom} />
      </label>
      <label className="block text-sm">
        Deskripsi singkat (Inggris)
        <span className={petunjuk}>Kalau kosong, teks Indonesianya yang dipakai.</span>
        <textarea name="ringkasanEn" rows={3} maxLength={600} defaultValue={inggris(proyek?.ringkasan)} className={kolom} />
      </label>
      <details className="rounded-lg border px-4 py-3">
        <summary className="cursor-pointer text-sm">Isi case study: peran, konteks, cerita, dan gambar</summary>
        <div className="space-y-5 pt-4">
          <IsianTeks daftar={DETAIL} proyek={proyek} />
          <label className="block text-sm">
            Susunan case study
            <select name="susunan" value={susunan} onChange={(e) => setSusunan(e.target.value === "uiux" ? "uiux" : "")} className={kolom}>
              <option value="">Cerita bebas</option>
              <option value="uiux">UI/UX</option>
            </select>
            <span className={petunjuk}>Isi susunan yang satunya tetap tersimpan. Bagian yang kosong tidak tampil di situs.</span>
          </label>
          {/* Disembunyikan, bukan dilepas, supaya isinya tetap ikut terkirim. */}
          <div className={cn("space-y-5", susunan === "uiux" && "hidden")}>
            <IsianTeks daftar={CERITA} proyek={proyek} />
          </div>
          <div className={cn("space-y-5", susunan !== "uiux" && "hidden")}>
            <IsianTeks daftar={KASUS} proyek={proyek} />
          </div>
          <IsianGaleri uiux={susunan === "uiux"} isi={galeri} ubah={setGaleri} sibuk={sibuk} setSibuk={setSibuk} setGalat={setGalat} />
        </div>
      </details>
      {galat && (
        <p role="alert" className="text-sm text-primary">
          {galat}
        </p>
      )}
      <div className="flex gap-3">
        <button disabled={proses || sibuk} className={tombol}>
          {proses ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" disabled={proses} onClick={onBatal} className={tombolGaris}>
          Batal
        </button>
      </div>
    </form>
  )
}

/** Tombol on/off beserta statusnya. */
export function SaklarTampil({
  proyek,
  proses,
  ringkas,
  onUbah,
}: {
  proyek: Proyek
  proses: boolean
  /** Tulisannya pendek, untuk tempat yang sempit. */
  ringkas?: boolean
  onUbah: (tampil: boolean) => void
}) {
  const tampil = proyek.tampil !== false
  return (
    <button
      type="button"
      role="switch"
      aria-checked={tampil}
      aria-label={`Tampilkan ${proyek.nama} di situs`}
      disabled={proses}
      onClick={() => onUbah(!tampil)}
      className="flex min-h-11 cursor-pointer items-center gap-2 text-sm disabled:cursor-default disabled:opacity-60"
    >
      <span
        aria-hidden
        className={`flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${tampil ? "bg-primary" : "bg-muted-foreground/40"}`}
      >
        <span
          className={`size-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${tampil ? "translate-x-5" : ""}`}
        />
      </span>
      <span className={ringkas ? "w-6 text-left" : "w-28 text-left"}>
        {ringkas ? (tampil ? "On" : "Off") : tampil ? "Tampil" : "Disembunyikan"}
      </span>
    </button>
  )
}

export function PanelProyek({
  daftar,
  buka,
  setBuka,
}: {
  daftar: Proyek[]
  /** null: form tertutup, "baru": tambah, selain itu id proyek yang diedit. */
  buka: string | null
  setBuka: (id: string | null) => void
}) {
  const { hasil, setHasil, proses, jalankan } = useAksi()
  const tanya = useKonfirmasi()

  const bukaForm = (id: string | null) => {
    setHasil(null)
    setBuka(id)
  }
  const selesai = (h: Hasil) => {
    setBuka(null)
    setHasil(h)
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Proyek</h2>
        <p className="mt-1 text-muted-foreground">
          Urutannya sama dengan di situs. Empat proyek teratas yang tampil juga muncul di beranda.
        </p>
      </header>
      {hasil && (
        <p role="status" className={cn(kartu, "px-5 py-3 text-sm")}>
          {hasil.pesan}
        </p>
      )}

      {buka === "baru" ? (
        <FormProyek onSelesai={selesai} onBatal={() => bukaForm(null)} />
      ) : (
        <button type="button" onClick={() => bukaForm("baru")} className={tombol}>
          Tambah proyek
        </button>
      )}

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 min-[1800px]:grid-cols-4">
        {daftar.map((p, i) => (
          <li key={p.id} className={buka === p.id ? "col-span-full" : undefined}>
            {buka === p.id ? (
              <FormProyek proyek={p} onSelesai={selesai} onBatal={() => bukaForm(null)} />
            ) : (
              <div className={cn(kartu, "flex h-full flex-col gap-4 p-4")}>
                <Image src={p.gambar} alt="" width={640} height={400} className={cn(isiKartu, "aspect-[16/10] w-full rounded-2xl object-cover object-top", p.tampil === false && "opacity-50 grayscale")} />
                <div className="relative min-w-0 flex-1">
                  <div className="absolute top-0 right-0 flex gap-1">
                    {([[-1, "Naikkan", ArrowUp], [1, "Turunkan", ArrowDown]] as const).map(([arah, nama, Ikon]) => (
                      <button
                        key={arah}
                        type="button"
                        aria-label={`${nama} ${p.nama}`}
                        title={nama}
                        disabled={proses || i + arah < 0 || i + arah >= daftar.length}
                        onClick={() => jalankan(() => geserProyek(p.id, arah))}
                        className="grid size-9 cursor-pointer place-items-center rounded-full border transition-colors hover:bg-foreground/10 disabled:cursor-default disabled:opacity-30"
                      >
                        <Ikon aria-hidden className="size-4" />
                      </button>
                    ))}
                  </div>
                  <p className="pr-20 text-lg font-semibold">
                    {i + 1}. {p.nama}
                  </p>
                  <p className="pr-20 text-sm text-muted-foreground">
                    {p.kategori.join(", ")}
                    {p.status && ` · ${dictionaries.id.pilihanStatus[p.status]}`}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{p.href}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SaklarTampil proyek={p} proses={proses} onUbah={(tampil) => jalankan(() => aturTampil(p.id, tampil))} />
                  <div className="flex gap-2">
                    <button type="button" disabled={proses} onClick={() => bukaForm(p.id)} className={tombolGaris}>
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={proses}
                      onClick={async () => {
                        const setuju = await tanya({
                          judul: `Hapus ${p.nama}?`,
                          pesan: "Proyek yang dihapus tidak bisa dikembalikan. Kalau hanya mau disembunyikan, pakai tombol on/off.",
                          ya: "Ya, hapus",
                          bahaya: true,
                        })
                        if (setuju) jalankan(() => hapusProyek(p.id))
                      }}
                      className={tombolGaris}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {daftar.length === 0 && <p className="text-muted-foreground">Belum ada proyek.</p>}
    </div>
  )
}
