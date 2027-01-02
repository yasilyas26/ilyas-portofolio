import { Building2, ExternalLink, Eye, FileDown, FolderOpen, Images } from "lucide-react"
import type { IsiSitus } from "@/content/isi"
import { alamatGrafis } from "@/lib/i18n"
import type { KelompokGrafis } from "@/lib/skema-isi"
import { perSegmen, totalTayangan } from "@/lib/tayangan"
import { perDaftarTempat } from "@/lib/tempat-karya"
import { cn } from "@/lib/utils"
import { Angka, BagianHalaman, KartuStatus, Label } from "./bagian-dasbor"
import { kartu, tombolGaris, WARNA } from "./gaya"
import type { Tab } from "./menu"

const jumlah = (n: number, nama: string) => (n ? `${n} ${nama}` : "")
const gabung = (...isi: string[]) => isi.filter(Boolean).join(", ")

/** Dashboard Graphic Designer: angka ringkas, bagian halaman, karya tiap tempat, tayangan tiap segmen, kartu, dan CV. */
export function DasborGrafis({
  isi,
  onBuka,
  onBagian,
}: {
  isi: IsiSitus
  onBuka: (tab: Tab) => void
  /** Buka formulir halaman, langsung di bagian ini. */
  onBagian: (id: KelompokGrafis) => void
}) {
  const { portofolio: p, grafis, kontak, pengalaman, organisasi } = isi
  const { karya, pencapaian, perusahaan } = grafis
  // Lainnya hanya tampil kalau ada isinya.
  const tempat = perDaftarTempat(karya, grafis.tempat.map((t) => t.nama), "Lainnya", "id").filter((m, i, d) => i < d.length - 1 || m.karya.length)
  const video = karya.filter((k) => k.video).length
  const tayangan = totalTayangan(pencapaian, "id")
  const segmen = perSegmen(pencapaian, "id")
  const tanpaTujuan = karya.filter((k) => !k.tujuan.id).length

  const bagian = [
    { nama: "Hero", ket: grafis.judul.id, ada: true, href: alamatGrafis("id"), buka: () => onBagian("hero") },
    { nama: "Perusahaan", ket: perusahaan.map((c) => c.nama).join(", "), ada: perusahaan.length > 0, href: alamatGrafis("id"), buka: () => onBagian("perusahaan") },
    { nama: "Keahlian dan tools", ket: gabung(jumlah(grafis.keahlian.length, "keahlian"), jumlah(grafis.tools.length, "tools")), ada: grafis.keahlian.length > 0, href: alamatGrafis("id"), buka: () => onBagian("keahlian") },
    { nama: "Tentang", ket: "Kalimat besar dengan gambar di sela katanya", ada: true, href: alamatGrafis("id", "tentang"), buka: () => onBagian("tentang") },
    {
      nama: "Pengalaman",
      ket: gabung(jumlah(pengalaman.daftar.length, "pengalaman"), jumlah(organisasi.daftar.length, "organisasi")),
      ada: pengalaman.daftar.length + organisasi.daftar.length > 0,
      href: alamatGrafis("id", "pengalaman"),
      buka: () => onBuka("pengalaman"),
    },
    { nama: "Pencapaian", ket: gabung(jumlah(pencapaian.length, "video"), jumlah(segmen.length, "segmen")), ada: pencapaian.length > 0, href: alamatGrafis("id", "pencapaian"), buka: () => onBagian("pencapaian") },
    { nama: "Karya Terpilih", ket: jumlah(karya.length, "karya"), ada: karya.length > 0, href: alamatGrafis("id", "karya"), buka: () => onBagian("karya") },
    { nama: "Kontak", ket: kontak.email, ada: true, href: alamatGrafis("id", "kontak"), buka: () => onBuka("kontak") },
  ]
  const status = [
    {
      judul: "Kartu di layar pertama",
      pesan: p.grafisAktif ? "Pengunjung bisa membuka kartunya." : `Abu-abu dan tidak bisa dibuka. Tulisannya: ${p.grafisStatus.id}.`,
      label: p.grafisAktif ? "On" : "Off",
      warna: p.grafisAktif ? WARNA.hijau : WARNA.merah,
      tombol: "Atur kartu",
      buka: () => onBuka("pilih"),
    },
    {
      judul: "CV Graphic Designer",
      pesan: kontak.cvGrafis ? "Sudah bisa diunduh pengunjung." : "Belum diupload, jadi tidak tampil di situs.",
      label: kontak.cvGrafis ? "Terpasang" : "Belum ada",
      warna: kontak.cvGrafis ? WARNA.hijau : WARNA.jingga,
      tombol: "Atur CV",
      buka: () => onBuka("kontak"),
    },
    {
      judul: "Tujuan desain",
      pesan: tanpaTujuan
        ? `${tanpaTujuan} dari ${karya.length} karya belum punya tujuan desain. Hanya tampil di PDF.`
        : "Semua karya sudah punya tujuan desain.",
      label: tanpaTujuan ? "Belum lengkap" : "Lengkap",
      warna: tanpaTujuan ? WARNA.jingga : WARNA.hijau,
      tombol: "Isi karya",
      buka: () => onBagian("karya"),
    },
  ]

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Graphic Designer</h2>
          <p className="mt-1 max-w-prose text-muted-foreground">Cek isi halamannya dan lengkapi yang masih kosong.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={alamatGrafis("id")} target="_blank" className={cn(tombolGaris, "flex min-h-11 items-center gap-2")}>
            <ExternalLink aria-hidden className="size-4" />
            Lihat halaman
          </a>
          <button type="button" onClick={() => onBuka("pdf")} className={cn(tombolGaris, "flex min-h-11 items-center gap-2")}>
            <FileDown aria-hidden className="size-4" />
            Buat PDF
          </button>
        </div>
      </header>

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Angka ikon={Images} warna={WARNA.ungu} nama="Karya" nilai={karya.length} ket={video ? `${video} di antaranya video` : "Belum ada video"} />
        <Angka ikon={FolderOpen} warna={WARNA.hijau} nama="Tempat" nilai={tempat.filter((m) => m.karya.length).length} ket="yang punya karya" />
        <Angka ikon={Eye} warna={WARNA.jingga} nama="Tayangan" nilai={tayangan?.teks ?? 0} ket={`dari ${pencapaian.length} video`} />
        <Angka ikon={Building2} warna={WARNA.merah} nama="Perusahaan" nilai={perusahaan.length} ket={`${perusahaan.filter((c) => c.logo).length} dengan logo`} />
      </ul>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-4">
          <BagianHalaman pesan="Pengalaman dan Kontak dipakai bersama UI/UX & Web Dev, jadi menunya ada di sana." daftar={bagian} />
          <ul className="grid gap-4 md:grid-cols-3">
            {status.map((s) => (
              <KartuStatus key={s.judul} {...s} />
            ))}
          </ul>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <section className={cn(kartu, "p-4 sm:p-5")}>
            <h3 className="text-lg font-semibold">Karya tiap tempat</h3>
            <ul className="mt-3 divide-y">
              {tempat.map((m, i) => (
                <li key={i} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate font-medium">{m.nama}</span>
                  <Label warna={m.karya.length ? WARNA.hijau : WARNA.jingga}>{m.karya.length ? `${m.karya.length} karya` : "Belum ada"}</Label>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onBagian("karya")} className={cn(tombolGaris, "mt-3 min-h-11 w-full")}>
              Tambah atau atur karya
            </button>
          </section>
          <section className={cn(kartu, "p-4 sm:p-5")}>
            <h3 className="text-lg font-semibold">Tayangan tiap segmen</h3>
            <ul className="mt-3 divide-y">
              {segmen.map((s) => (
                <li key={s.nama} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 font-medium">{s.nama || "Video lainnya"}</span>
                  <span className="shrink-0 font-semibold tabular-nums">{s.total?.teks ?? "Tidak terbaca"}</span>
                </li>
              ))}
            </ul>
            {segmen.length === 0 && <p className="text-sm text-muted-foreground">Belum ada video.</p>}
            <button type="button" onClick={() => onBagian("pencapaian")} className={cn(tombolGaris, "mt-3 min-h-11 w-full")}>
              Perbarui tayangan
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
