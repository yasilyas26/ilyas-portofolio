"use client"

import Image from "next/image"
import { useEffect, useState, useTransition } from "react"
import { KATEGORI, type Proyek } from "@/content/proyek"
import { hapusProyek, simpan, type Hasil } from "./actions"
import { kolom, tombol, tombolGaris } from "./gaya"
import { perkecil } from "./perkecil"

/** Yang sama dengan Indonesia dikosongkan, supaya ikut berubah saat teks Indonesianya diganti. */
const inggris = (teks?: Proyek["ringkasan"]) => (teks && teks.en !== teks.id ? teks.en : "")

const DETAIL: { nama: "peran" | "konteks" | "cerita"; label: string; maks: number; baris?: number }[] = [
  { nama: "peran", label: "Peran, misalnya Web Developer", maks: 100 },
  { nama: "konteks", label: "Konteks, misalnya tugas kuliah atau klien", maks: 150 },
  { nama: "cerita", label: "Cerita proyek", maks: 5000, baris: 10 },
]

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
  const [galat, setGalat] = useState("")
  const [pratinjau, setPratinjau] = useState("")

  useEffect(() => () => URL.revokeObjectURL(pratinjau), [pratinjau])

  const kirim = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setGalat("")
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
    <form onSubmit={kirim} className="blur-fade space-y-5 rounded-2xl border p-5 sm:p-6">
      <h2 className="text-xl font-medium">{proyek ? `Edit ${proyek.nama}` : "Proyek baru"}</h2>
      <input type="hidden" name="id" value={proyek?.id ?? ""} />
      <label className="block text-sm">
        Gambar (rasio 16:10 paling pas)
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
        Nama
        <input name="nama" required maxLength={80} defaultValue={proyek?.nama} className={kolom} />
      </label>
      <label className="block text-sm">
        Logo proyek (opsional, paling bagus PNG transparan)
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
      <label className="block text-sm">
        Link
        <input name="href" type="url" required maxLength={500} placeholder="https://" defaultValue={proyek?.href} className={kolom} />
      </label>
      <fieldset className="text-sm">
        <legend>Kategori, boleh lebih dari satu</legend>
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
        Teknologi, pisahkan dengan koma
        <input name="teknologi" maxLength={200} placeholder="Laravel, MySQL" defaultValue={proyek?.teknologi.join(", ")} className={kolom} />
      </label>
      <label className="block text-sm">
        Deskripsi (Indonesia)
        <textarea name="ringkasanId" required rows={3} maxLength={600} defaultValue={proyek?.ringkasan.id} className={kolom} />
      </label>
      <label className="block text-sm">
        Deskripsi (Inggris). Kalau kosong, pakai yang Indonesia.
        <textarea name="ringkasanEn" rows={3} maxLength={600} defaultValue={inggris(proyek?.ringkasan)} className={kolom} />
      </label>
      <details className="rounded-lg border px-4 py-3">
        <summary className="cursor-pointer text-sm">Halaman detail (opsional)</summary>
        <div className="space-y-5 pt-4">
          {DETAIL.map(({ nama, label, maks, baris }) =>
            (["id", "en"] as const).map((l) => {
              const atribut = {
                name: `${nama}${l === "id" ? "Id" : "En"}`,
                maxLength: maks,
                defaultValue: l === "id" ? proyek?.[nama].id : inggris(proyek?.[nama]),
                className: kolom,
              }
              return (
                <label key={nama + l} className="block text-sm">
                  {label} ({l === "id" ? "Indonesia" : "Inggris"})
                  {baris ? <textarea rows={baris} {...atribut} /> : <input {...atribut} />}
                </label>
              )
            }),
          )}
          <p className="text-sm text-muted-foreground">
            Di cerita, awali baris dengan ## untuk subjudul dan - untuk daftar.
            Kolom Inggris yang kosong memakai teks Indonesia.
          </p>
        </div>
      </details>
      {galat && (
        <p role="alert" className="text-sm text-primary">
          {galat}
        </p>
      )}
      <div className="flex gap-3">
        <button disabled={proses} className={tombol}>
          {proses ? "Menyimpan..." : "Simpan"}
        </button>
        <button type="button" disabled={proses} onClick={onBatal} className={tombolGaris}>
          Batal
        </button>
      </div>
    </form>
  )
}

export function PanelProyek({ daftar }: { daftar: Proyek[] }) {
  // null: form tertutup, "baru": tambah, selain itu id proyek yang diedit.
  const [buka, setBuka] = useState<string | null>(null)
  const [hasil, setHasil] = useState<Hasil>(null)
  const [proses, mulai] = useTransition()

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
          Tampil di beranda, halaman semua proyek, dan halaman detailnya masing-masing.
        </p>
      </header>
      {hasil && (
        <p role="status" className="rounded-lg bg-muted px-4 py-3 text-sm">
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

      <ul className="space-y-4">
        {daftar.map((p) => (
          <li key={p.id}>
            {buka === p.id ? (
              <FormProyek proyek={p} onSelesai={selesai} onBatal={() => bukaForm(null)} />
            ) : (
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border p-4">
                <Image src={p.gambar} alt="" width={128} height={80} className="h-20 w-32 rounded-lg border object-cover object-top" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.nama}</p>
                  <p className="text-sm text-muted-foreground">{p.kategori.join(", ")}</p>
                  <p className="truncate text-sm text-muted-foreground">{p.href}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={proses} onClick={() => bukaForm(p.id)} className={tombolGaris}>
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={proses}
                    onClick={() => {
                      if (!confirm(`Hapus ${p.nama}? Ini tidak bisa dibatalkan.`)) return
                      mulai(async () => {
                        try {
                          setHasil(await hapusProyek(p.id))
                        } catch {
                          setHasil({ ok: false, pesan: "Koneksi ke server gagal. Coba lagi." })
                        }
                      })
                    }}
                    className={tombolGaris}
                  >
                    Hapus
                  </button>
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
