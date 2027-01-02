"use client"

import { Briefcase, Check, ExternalLink, FolderOpen, ListChecks, Plus, Users } from "lucide-react"
import Image from "next/image"
import { daftarCv, type IsiSitus } from "@/content/isi"
import type { Proyek } from "@/content/proyek"
import type { Changelog as DataChangelog } from "@/lib/changelog"
import { alamat } from "@/lib/i18n"
import type { Kunjungan } from "@/lib/kunjungan"
import { cn } from "@/lib/utils"
import { aturTampil } from "./actions"
import { Changelog } from "./changelog"
import { Angka, BagianHalaman, KartuStatus } from "./bagian-dasbor"
import { isiKartu, kartu, tombolGaris, WARNA } from "./gaya"
import type { Tab } from "./menu"
import { SaklarTampil, useAksi } from "./panel-proyek"
import { Pengunjung } from "./pengunjung"

/** Cerita yang dipakai di halamannya. Susunan UI/UX diwakili bagian masalah. */
const cerita = (p: Proyek) => (p.susunan === "uiux" ? p.kasus?.masalah : p.cerita) ?? { id: "", en: "" }

/** Yang membuat case study sebuah proyek lengkap. */
const SYARAT: { nama: string; ada: (p: Proyek) => boolean }[] = [
  { nama: "Logo", ada: (p) => Boolean(p.logo) },
  { nama: "Peran", ada: (p) => Boolean(p.peran.id) },
  { nama: "Konteks", ada: (p) => Boolean(p.konteks.id) },
  { nama: "Status", ada: (p) => Boolean(p.status) },
  { nama: "Cerita", ada: (p) => Boolean(cerita(p).id) },
  { nama: "Galeri", ada: (p) => p.galeri.length > 0 },
  { nama: "Inggris", ada: (p) => p.ringkasan.en !== p.ringkasan.id && cerita(p).en !== cerita(p).id },
]

function LogoKecil({ proyek }: { proyek: Proyek }) {
  if (proyek.logo) return <Image src={proyek.logo} alt="" width={36} height={36} className="size-9 shrink-0 object-contain" />
  return (
    <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-foreground/10 font-bold">
      {proyek.nama[0]}
    </span>
  )
}

/** Dashboard UI/UX & Web Dev: angka ringkas, pengunjung, proyek, bagian halaman, kartu, dan CV. */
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
  onBuka: (tab: Tab) => void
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
  // CV Graphic Designer ada di dashboardnya sendiri.
  const cv = daftarCv(kontak).filter((c) => c.nama !== "Graphic Designer")
  const cvKosong = cv.filter((c) => !c.href)
  const { beranda, tentang, pengalaman, organisasi, kuliah } = isi
  const bagian = [
    { nama: "Beranda", ket: beranda.judul.slice(1).map((b) => b.utama.id).join(", "), ada: true, href: alamat("id"), buka: () => onBuka("beranda") },
    { nama: "Keahlian", ket: tentang.keahlian.map((k) => k.nama.id).join(", "), ada: tentang.keahlian.length > 0, href: alamat("id"), buka: () => onBuka("tentang") },
    { nama: "Pengalaman", ket: `${pengalaman.daftar.length} pengalaman`, ada: pengalaman.daftar.length > 0, href: alamat("id", "pengalaman"), buka: () => onBuka("pengalaman") },
    { nama: "Organisasi & Event", ket: `${organisasi.daftar.length} organisasi dan event`, ada: organisasi.daftar.length > 0, href: alamat("id", "pengalaman"), buka: () => onBuka("organisasi") },
    { nama: "Proyek Kuliah", ket: `${kuliah.daftar.length} proyek`, ada: kuliah.daftar.length > 0, href: alamat("id", "pengalaman"), buka: () => onBuka("kuliah") },
    { nama: "Tentang", ket: "Bio, kemampuan teknis, dan grafik GitHub", ada: true, href: alamat("id", "tentang"), buka: () => onBuka("tentang") },
    { nama: "Proyek", ket: `${tampil} proyek tampil`, ada: tampil > 0, href: alamat("id", "proyek"), buka: () => onBuka("proyek") },
    { nama: "Kontak", ket: kontak.email, ada: true, href: alamat("id", "kontak"), buka: () => onBuka("kontak") },
  ]

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">UI/UX & Web Dev</h2>
          <p className="mt-1 text-muted-foreground">Cek isi halamannya dan lengkapi yang masih kosong.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={alamat("id")} target="_blank" className={cn(tombolGaris, "flex min-h-11 items-center gap-2")}>
            <ExternalLink aria-hidden className="size-4" />
            Lihat halaman
          </a>
          <button
            type="button"
            onClick={() => onProyek("baru")}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm font-bold text-background transition-opacity hover:opacity-85"
          >
            <Plus aria-hidden className="size-4" />
            Tambah proyek
          </button>
        </div>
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

          <section className={cn(kartu, "min-w-0 p-5 max-md:hidden")}>
            <h3 className="text-lg font-semibold">Proyek</h3>
            <p className="text-sm text-muted-foreground">Kotak bergaris berarti masih kosong. Klik nama proyek untuk mengisinya.</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[44rem] border-separate border-spacing-1.5 text-sm">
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
                    <th scope="col" className="w-28 font-medium">
                      Di situs
                    </th>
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
                      <td className="py-0 pr-0 pl-2">
                        <SaklarTampil proyek={p} proses={proses} onUbah={(v) => jalankan(() => aturTampil(p.id, v))} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>


      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <BagianHalaman pesan="Urut seperti di situs. Pengalaman, Organisasi, dan Kontak juga dipakai di Graphic Designer." daftar={bagian} />
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <KartuStatus
            judul="Kartu di layar pertama"
            pesan={pilihan.uiuxAktif ? "Pengunjung bisa membuka kartunya." : `Abu-abu dan tidak bisa dibuka. Tulisannya: ${pilihan.uiuxStatus.id}.`}
            label={pilihan.uiuxAktif ? "On" : "Off"}
            warna={pilihan.uiuxAktif ? WARNA.hijau : WARNA.merah}
            tombol="Atur kartu"
            buka={() => onBuka("pilih")}
          />
          <KartuStatus
            judul="CV UI/UX dan Web Dev"
            pesan={cvKosong.length ? `Belum ada: ${cvKosong.map((c) => c.nama).join(", ")}. Yang kosong tidak tampil di situs.` : "Keduanya sudah bisa diunduh pengunjung."}
            label={`${cv.length - cvKosong.length} dari ${cv.length} terpasang`}
            warna={cvKosong.length ? WARNA.jingga : WARNA.hijau}
            tombol="Atur CV"
            buka={() => onBuka("kontak")}
          />
        </ul>
      </div>

      <Changelog data={changelog} />
    </div>
  )
}
