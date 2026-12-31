import Image from "next/image"
import { BisaDiperbesar } from "@/components/bisa-diperbesar"
import { Reveal } from "@/components/ui/reveal"
import type { GambarGaleri } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { cn } from "@/lib/utils"

/** Gambar di case study. Yang melebar satu baris penuh, yang tegak berdua. */
export function Galeri({
  gambar,
  judul,
  nama,
  lang,
  children,
}: {
  gambar: GambarGaleri[]
  judul: string
  nama: string
  lang: Locale
  /** Pengantar di bawah judul. */
  children?: React.ReactNode
}) {
  const t = dictionaries[lang]
  const tegak = gambar.map((g) => g.height > g.width)
  // Layar HP semua: bertiga di layar lebar.
  const bertiga = tegak.length > 2 && !tegak.includes(false)
  // Gambar tegak yang tidak punya pasangan ditaruh di tengah, bukan meninggalkan lubang.
  const sendirian = tegak.map((v, i) => {
    if (bertiga || !v || tegak[i + 1]) return false
    return (i - tegak.lastIndexOf(false, i)) % 2 === 1
  })

  return (
    <section className="border-t py-8 last:pb-0">
      <h2 className="text-2xl font-semibold tracking-tight">{judul}</h2>
      {children}
      <div className={cn("mt-6 grid grid-cols-2 gap-x-4 gap-y-8", bertiga && "sm:grid-cols-3")}>
        {gambar.map((g, i) => (
          <Reveal key={g.src} className={cn((!tegak[i] || sendirian[i]) && "col-span-2")}>
            <figure className={cn(sendirian[i] && "mx-auto w-1/2")}>
              <BisaDiperbesar gambar={g} nama={nama} ket={g.ket[lang]} tutup={t.tutupGambar}>
                <Image
                  src={g.src}
                  alt={`${t.tampilan} ${nama} ${i + 1}`}
                  width={g.width}
                  height={g.height}
                  sizes={tegak[i] ? "(min-width: 1152px) 356px, 50vw" : "(min-width: 1152px) 728px, 100vw"}
                  className="h-auto w-full"
                />
              </BisaDiperbesar>
              {g.ket[lang] && <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{g.ket[lang]}</figcaption>}
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
