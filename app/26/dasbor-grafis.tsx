import { ExternalLink } from "lucide-react"
import type { IsiSitus } from "@/content/isi"
import { cn } from "@/lib/utils"
import { kartu, tombolGaris, WARNA } from "./gaya"
import type { Tab } from "./menu"

/** Dashboard Graphic Designer. Portofolionya belum ada, jadi isinya baru kartu, halaman sementara, dan CV. */
export function DasborGrafis({ isi, onBuka }: { isi: IsiSitus; onBuka: (tab: Tab) => void }) {
  const { portofolio: p, grafis, kontak } = isi
  const daftar = [
    {
      judul: "Kartu di layar pertama",
      pesan: p.grafisAktif
        ? "Pengunjung bisa membuka kartunya."
        : `Kartunya abu-abu dan tidak bisa dibuka. Tulisannya: ${p.grafisStatus.id}.`,
      label: p.grafisAktif ? "On" : "Off",
      warna: p.grafisAktif ? WARNA.hijau : WARNA.merah,
      tombol: "Atur kartu",
      tab: "pilih",
    },
    {
      judul: "Halaman sementara",
      pesan: `${grafis.judul.id}. ${grafis.pesan.id}`,
      label: "Tampil di situs",
      warna: WARNA.ungu,
      tombol: "Edit halaman",
      tab: "grafis",
    },
    {
      judul: "CV Graphic Designer",
      pesan: kontak.cvGrafis ? "Sudah bisa diunduh pengunjung." : "Belum diupload, jadi tidak tampil di situs.",
      label: kontak.cvGrafis ? "Terpasang" : "Belum ada",
      warna: kontak.cvGrafis ? WARNA.hijau : WARNA.jingga,
      tombol: "Atur CV",
      tab: "kontak",
    },
  ] as const

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-4 px-1 py-2">
        <div>
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Graphic Designer</h2>
          <p className="mt-1 max-w-prose text-muted-foreground">
            Portofolio ini belum dibuat, jadi pengunjung baru melihat halaman sementara.
          </p>
        </div>
        <a href="/graphic-design" target="_blank" className={cn(tombolGaris, "flex items-center gap-2")}>
          <ExternalLink aria-hidden className="size-4" />
          Lihat halaman
        </a>
      </header>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {daftar.map((d) => (
          <li key={d.judul} className={cn(kartu, "flex flex-col p-4 sm:p-5")}>
            <h3 className="text-lg font-semibold">{d.judul}</h3>
            <p className="mt-1 mb-4 flex-1 text-sm text-muted-foreground">{d.pesan}</p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span style={{ background: d.warna }} className="rounded-full px-3 py-1 text-xs font-bold text-[#141413]">
                {d.label}
              </span>
              <button type="button" onClick={() => onBuka(d.tab)} className={cn(tombolGaris, "min-h-11")}>
                {d.tombol}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
