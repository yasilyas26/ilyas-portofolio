import { LogoTempat } from "@/components/logo-tempat"
import { PitaGulir } from "@/components/pita-gulir"
import { Stiker } from "@/components/stiker"

/** Dua pita menyilang berisi tempat yang pernah bekerja sama. Gayanya di globals.css (.pita). */
export function PitaGrafis({ judul, perusahaan }: { judul: string; perusahaan: { nama: string; logo: string }[] }) {
  if (!perusahaan.length) return null
  // Satu putaran harus lebih lebar dari layar, dan ada dua salinan supaya menyambung.
  const isi = Array.from({ length: Math.ceil(12 / perusahaan.length) }, () => perusahaan).flat()

  return (
    <PitaGulir data-blok="" aria-label={judul} className="relative h-56 overflow-clip sm:h-72">
      <ul className="sr-only">
        {perusahaan.map((p) => (
          <li key={p.nama}>{p.nama}</li>
        ))}
      </ul>
      {["pita pita-belakang", "pita"].map((kelas) => (
        <div key={kelas} aria-hidden className={kelas}>
          <div className="pita-isi">
            {[...isi, ...isi].map((p, i) => (
              <span key={i} className="flex shrink-0 items-center gap-3 pr-8 text-lg font-bold tracking-tight sm:text-xl">
                {p.logo && <LogoTempat src={p.logo} />}
                {p.nama}
                <Stiker jenis="kilau" className="ml-5 size-4" />
              </span>
            ))}
          </div>
        </div>
      ))}
    </PitaGulir>
  )
}
