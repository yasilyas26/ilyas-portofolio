import Image from "next/image"
import { Reveal } from "@/components/ui/reveal"
import type { Proyek } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { cn } from "@/lib/utils"

/** Gambar di case study. Yang melebar satu baris penuh, yang tegak berdua. */
export function Galeri({ proyek, lang }: { proyek: Proyek; lang: Locale }) {
  const t = dictionaries[lang]
  const tegak = proyek.galeri.map((g) => g.height > g.width)
  // Gambar tegak yang tidak punya pasangan ditaruh di tengah, bukan meninggalkan lubang.
  const sendirian = tegak.map((v, i) => {
    if (!v || tegak[i + 1]) return false
    return (i - tegak.lastIndexOf(false, i)) % 2 === 1
  })

  return (
    <section className="border-t py-8 last:pb-0">
      <h2 className="text-2xl font-semibold tracking-tight">{t.galeri}</h2>
      <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8">
        {proyek.galeri.map((g, i) => (
          <Reveal key={g.src} className={cn((!tegak[i] || sendirian[i]) && "col-span-2")}>
            <figure className={cn(sendirian[i] && "mx-auto w-1/2")}>
              <a href={g.src} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border">
                <Image
                  src={g.src}
                  alt={`${t.tampilan} ${proyek.nama} ${i + 1}`}
                  width={g.width}
                  height={g.height}
                  sizes={tegak[i] ? "(min-width: 1152px) 356px, 50vw" : "(min-width: 1152px) 728px, 100vw"}
                  className="h-auto w-full"
                />
              </a>
              {g.ket[lang] && <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{g.ket[lang]}</figcaption>}
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
