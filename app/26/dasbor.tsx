"use client"

import { ArrowUpRight, Briefcase, Check, FolderOpen, ListChecks, Plus, Users, type LucideIcon } from "lucide-react"
import Image from "next/image"
import { daftarCv, type IsiSitus } from "@/content/isi"
import type { Proyek } from "@/content/proyek"
import { dictionaries } from "@/content/site"
import type { Changelog as DataChangelog } from "@/lib/changelog"
import type { Kunjungan } from "@/lib/kunjungan"
import { cn } from "@/lib/utils"
import { aturTampil } from "./actions"
import { Changelog } from "./changelog"
import { isiKartu, kartu, tombolGaris, WARNA } from "./gaya"
import { SaklarTampil, useAksi } from "./panel-proyek"
import { Pengunjung } from "./pengunjung"

/** Yang membuat case study sebuah proyek lengkap. */
const SYARAT: { nama: string; ada: (p: Proyek) => boolean }[] = [
  { nama: "Logo", ada: (p) => Boolean(p.logo) },
  { nama: "Peran", ada: (p) => Boolean(p.peran.id) },
  { nama: "Konteks", ada: (p) => Boolean(p.konteks.id) },
  { nama: "Status", ada: (p) => Boolean(p.status) },
  { nama: "Cerita", ada: (p) => Boolean(p.cerita.id) },
  { nama: "Galeri", ada: (p) => p.galeri.length > 0 },
  { nama: "Inggris", ada: (p) => p.ringkasan.en !== p.ringkasan.id && p.cerita.en !== p.cerita.id },
]

function Angka({ ikon: Ikon, warna, nama, nilai, ket }: { ikon: LucideIcon; warna: string; nama: string; nilai: number; ket: string }) {
  return (
    <li className={cn(kartu, "p-4 sm:p-5")}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          style={{ background: warna, boxShadow: `0 6px 16px -4px ${warna}80` }}
          className="grid size-10 shrink-0 place-items-center rounded-full text-[#141413]"
        >
          <Ikon className="size-5" />
        </span>
        <span className="text-sm leading-tight font-medium">{nama}</span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">{nilai}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{ket}</p>
    </li>
  )
}

function LogoKecil({ proyek }: { proyek: Proyek }) {
  if (proyek.logo) return <Image src={proyek.logo} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/10 font-bold">
      {proyek.nama[0]}
    </span>
  )
}

function KartuStatus({ warna, judul, pesan, label }: { warna: string; judul: string; pesan: string; label: string }) {
  return (
    <li style={{ background: `color-mix(in srgb, ${warna} 18%, transparent)` }} className="rounded-2xl p-4">
      <h3 className="font-semibold">{judul}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{pesan}</p>
      <span style={{ background: warna }} className="mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold text-[#141413]">
        {label}
      </span>
    </li>
  )
}

/** Halaman pertama /26: ringkasan isi situs dan jalan pintas untuk mengubahnya. */
export function Dasbor({
  proyek,
  isi,
  kunjungan,
  changelog,
  onBuka,
  onProyek,
}: {
  proyek: Proyek[]
  isi: IsiSitus
  kunjungan: Kunjungan
  changelog: DataChangelog
  onBuka: (tab: "pilih" | "kontak") => void
  /** Buka formulir proyek: id proyeknya, atau "baru". */
  onProyek: (id: string) => void
}) {
  const { hasil, proses, jalankan } = useAksi()
  const tampil = proyek.filter((p) => p.tampil !== false).length
  const kurang = proyek.filter((p) => SYARAT.some((s) => !s.ada(p))).length
  const berjalan = (d: IsiSitus["pengalaman"]["daftar"]) => {
    const n = d.filter((k) => k.berjalan).length
    return n ? `${n} masih berlangsung` : "Semua sudah selesai"
  }
  const { portofolio: pilihan, kontak } = isi
  const cv = daftarCv(kontak)
  const cvKosong = cv.filter((c) => !c.href)

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Selamat datang, {isi.beranda.panggilan}</h2>
          <p className="mt-1 text-muted-foreground">Cek kondisi situs dan lengkapi yang masih kosong.</p>
        </div>
        <button
          type="button"
          onClick={() => onProyek("baru")}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground max-sm:w-full px-5 py-3 text-sm font-bold text-background transition-opacity hover:opacity-85"
        >
          <Plus aria-hidden className="size-4" />
          Tambah proyek
        </button>
      </header>

      {hasil && (
        <p role={hasil.ok ? "status" : "alert"} className={cn(kartu, "px-5 py-3 text-sm")}>
          {hasil.pesan}
        </p>
      )}

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Angka ikon={FolderOpen} warna={WARNA.ungu} nama="Proyek tampil" nilai={tampil} ket={`dari ${proyek.length} proyek`} />
        <Angka ikon={Briefcase} warna={WARNA.hijau} nama="Pengalaman" nilai={isi.pengalaman.daftar.length} ket={berjalan(isi.pengalaman.daftar)} />
        <Angka ikon={ListChecks} warna={WARNA.merah} nama="Belum lengkap" nilai={kurang} ket={kurang ? "proyek masih ada yang kosong" : "Semua proyek lengkap"} />
        <Angka ikon={Users} warna={WARNA.jingga} nama="Organisasi & Event" nilai={isi.organisasi.daftar.length} ket={berjalan(isi.organisasi.daftar)} />
      </ul>

      <Pengunjung data={kunjungan} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        {/* HP: satu kartu per proyek, tanpa tabel yang harus digeser. */}
        <section className={cn(kartu, "p-4 md:hidden")}>
          <h3 className="text-lg font-semibold">Proyek</h3>
          <ul className="mt-3 space-y-3">
            {proyek.map((p) => {
              const belum = SYARAT.filter((s) => !s.ada(p))
              return (
                <li key={p.id} className={cn(isiKartu, "rounded-2xl p-3")}>
                  <div className="flex items-center gap-3">
                    <LogoKecil proyek={p} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{p.nama}</p>
                      <p className="truncate text-sm text-muted-foreground">{p.kategori.join(", ")}</p>
                    </div>
                    <button type="button" aria-label={`Edit ${p.nama}`} onClick={() => onProyek(p.id)} className={cn(tombolGaris, "min-h-11")}>
                      Edit
                    </button>
                  </div>
                  <div aria-hidden className="mt-3 flex gap-1">
                    {SYARAT.map((s) => (
                      <span
                        key={s.nama}
                        style={s.ada(p) ? { background: WARNA.hijau } : undefined}
                        className="h-1.5 flex-1 rounded-full bg-foreground/15"
                      />
                    ))}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="min-w-0 text-sm text-muted-foreground">
                      {belum.length ? `Belum: ${belum.map((s) => s.nama.toLowerCase()).join(", ")}` : "Sudah lengkap"}
                    </p>
                    <SaklarTampil ringkas proyek={p} proses={proses} onUbah={(v) => jalankan(() => aturTampil(p.id, v))} />
                  </div>
                </li>
              )
            })}
          </ul>
          {proyek.length === 0 && <p className="mt-3 text-muted-foreground">Belum ada proyek.</p>}
        </section>

        <div className="grid min-w-0 grid-cols-1 content-start gap-4 max-md:hidden min-[1800px]:grid-cols-2">
          <section className={cn(kartu, "min-w-0 p-5")}>
            <h3 className="text-lg font-semibold">Kelengkapan proyek</h3>
            <p className="text-sm text-muted-foreground">Kotak bergaris berarti masih kosong. Klik nama proyek untuk mengisinya.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[38.5rem] border-separate border-spacing-1.5 text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="text-left font-normal text-muted-foreground">
                      Proyek
                    </th>
                    {SYARAT.map((s) => (
                      <th key={s.nama} scope="col" className="w-[4.25rem] font-medium">
                        {s.nama}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {proyek.map((p, i) => (
                    <tr key={p.id}>
                      <th scope="row" className="p-0 text-left font-medium">
                        <button
                          type="button"
                          onClick={() => onProyek(p.id)}
                          className={cn(isiKartu, "flex w-full cursor-pointer items-center gap-3 rounded-xl p-1.5 pr-3 transition-colors hover:text-primary")}
                        >
                          <LogoKecil proyek={p} />
                          {p.nama}
                        </button>
                      </th>
                      {SYARAT.map((s) => {
                        const ada = s.ada(p)
                        const warna = [WARNA.ungu, WARNA.hijau, WARNA.jingga][i % 3]
                        return (
                          <td key={s.nama} className="p-0">
                            <span
                              style={
                                ada
                                  ? { background: warna }
                                  : { background: "repeating-linear-gradient(-45deg, var(--border) 0 2px, transparent 2px 7px)" }
                              }
                              className="grid h-12 place-items-center rounded-xl text-[#141413]"
                            >
                              {ada && <Check aria-hidden className="size-4" />}
                              <span className="sr-only">{ada ? "Sudah diisi" : "Belum diisi"}</span>
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={cn(kartu, "min-w-0 p-5")}>
            <h3 className="text-lg font-semibold">Daftar proyek</h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[42rem] text-left text-sm">
                <thead className={isiKartu}>
                  <tr className="*:px-3 *:py-3 *:font-medium">
                    <th scope="col" className="rounded-l-xl">Nama</th>
                    <th scope="col">Kategori</th>
                    <th scope="col">Status</th>
                    <th scope="col">Di situs</th>
                    <th scope="col" className="rounded-r-xl">
                      <span className="sr-only">Tindakan</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {proyek.map((p) => (
                    <tr key={p.id} className="*:border-b *:px-3 *:py-2 last:*:border-0">
                      <td>
                        <span className="flex items-center gap-3 font-medium">
                          <LogoKecil proyek={p} />
                          {p.nama}
                        </span>
                      </td>
                      <td className="text-muted-foreground">{p.kategori.join(", ")}</td>
                      <td className="text-muted-foreground">
                        {p.status ? dictionaries.id.pilihanStatus[p.status] : "Belum diisi"}
                      </td>
                      <td>
                        <SaklarTampil proyek={p} proses={proses} onUbah={(v) => jalankan(() => aturTampil(p.id, v))} />
                      </td>
                      <td className="text-right">
                        <button type="button" aria-label={`Edit ${p.nama}`} onClick={() => onProyek(p.id)} className={tombolGaris}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {proyek.length === 0 && <p className="p-3 text-muted-foreground">Belum ada proyek.</p>}
            </div>
          </section>
        </div>

        <section className={cn(kartu, "self-start p-4 sm:p-5")}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Portofolio dan CV</h3>
            <button
              type="button"
              aria-label="Atur pilihan portofolio"
              onClick={() => onBuka("pilih")}
              className={cn(isiKartu, "grid size-10 cursor-pointer place-items-center rounded-full transition-colors hover:text-primary")}
            >
              <ArrowUpRight aria-hidden className="size-5" />
            </button>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-3 xl:grid-cols-1">
            <KartuStatus
              warna={pilihan.uiuxAktif ? WARNA.hijau : WARNA.merah}
              judul="UI/UX & Web Dev"
              pesan={(pilihan.uiuxAktif ? pilihan.uiuxKeterangan : pilihan.uiuxPesan).id}
              label={pilihan.uiuxAktif ? "On" : `Off: ${pilihan.uiuxStatus.id}`}
            />
            <KartuStatus
              warna={pilihan.grafisAktif ? WARNA.hijau : WARNA.merah}
              judul="Graphic Designer"
              pesan={(pilihan.grafisAktif ? pilihan.grafisKeterangan : pilihan.grafisPesan).id}
              label={pilihan.grafisAktif ? "On" : `Off: ${pilihan.grafisStatus.id}`}
            />
            <KartuStatus
              warna={cvKosong.length ? WARNA.jingga : WARNA.ungu}
              judul="CV"
              pesan={cvKosong.length ? `Belum ada: ${cvKosong.map((c) => c.nama).join(", ")}` : "Semua CV sudah bisa diunduh pengunjung."}
              label={`${cv.length - cvKosong.length} dari ${cv.length} terpasang`}
            />
          </ul>
          <button type="button" onClick={() => onBuka("kontak")} className={cn(tombolGaris, "mt-3 w-full")}>
            Atur kontak dan CV
          </button>
        </section>
      </div>

      <Changelog data={changelog} />
    </div>
  )
}
