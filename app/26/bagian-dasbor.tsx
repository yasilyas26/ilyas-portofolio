import { ExternalLink, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { isiKartu, kartu, tombolGaris, WARNA } from "./gaya"

// Potongan yang dipakai dashboard kedua portofolio.

export function Angka({ ikon: Ikon, warna, nama, nilai, ket }: { ikon: LucideIcon; warna: string; nama: string; nilai: number | string; ket: string }) {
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

export function Label({ warna, children }: { warna: string; children: React.ReactNode }) {
  return (
    <span style={{ background: warna }} className="shrink-0 rounded-full px-3 py-1 text-xs font-bold text-[#141413]">
      {children}
    </span>
  )
}

export type Bagian = {
  nama: string
  ket: string
  ada: boolean
  /** Alamat bagian ini di situs. */
  href: string
  buka: () => void
}

/** Bagian halaman, urut seperti di situs. Tiap baris bisa dilihat di situs atau langsung diedit. */
export function BagianHalaman({ pesan, daftar }: { pesan: string; daftar: Bagian[] }) {
  return (
    <section className={cn(kartu, "min-w-0 p-4 sm:p-5")}>
      <h3 className="text-lg font-semibold">Bagian halaman</h3>
      <p className="text-sm text-muted-foreground">{pesan}</p>
      <ul className="mt-4 space-y-2">
        {daftar.map((b) => (
          <li key={b.nama} className={cn(isiKartu, "flex items-center gap-2 rounded-2xl p-3 sm:px-4")}>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold">{b.nama}</h4>
              <p className="truncate text-sm text-muted-foreground">{b.ada ? b.ket : "Kosong, jadi tidak tampil di situs."}</p>
            </div>
            {b.ada ? (
              <a
                href={b.href}
                target="_blank"
                aria-label={`Lihat ${b.nama} di situs`}
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                <ExternalLink aria-hidden className="size-4" />
              </a>
            ) : (
              <Label warna={WARNA.jingga}>Kosong</Label>
            )}
            <button type="button" aria-label={`Edit ${b.nama}`} onClick={b.buka} className={cn(tombolGaris, "min-h-11 shrink-0")}>
              Edit
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Satu hal yang perlu dicek, dengan tombol ke tempat mengaturnya. */
export function KartuStatus({
  judul,
  pesan,
  label,
  warna,
  tombol,
  buka,
}: {
  judul: string
  pesan: string
  label: string
  warna: string
  tombol: string
  buka: () => void
}) {
  return (
    <li className={cn(kartu, "p-4 sm:p-5")}>
      <h3 className="font-semibold">{judul}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{pesan}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Label warna={warna}>{label}</Label>
        <button type="button" onClick={buka} className={cn(tombolGaris, "min-h-11")}>
          {tombol}
        </button>
      </div>
    </li>
  )
}
