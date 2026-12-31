import Image from "next/image"
import { BisaDiperbesar } from "@/components/bisa-diperbesar"
import { Galeri } from "@/components/galeri"
import { TeksCerita } from "@/components/teks-cerita"
import { Reveal } from "@/components/ui/reveal"
import type { BagianKasus, GambarGaleri, Proyek, TempatGambar } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { cn } from "@/lib/utils"

const nomor = (n: number) => String(n).padStart(2, "0")
/** Satu keputusan atau langkah. Yang ditulis sebagai teks tidak punya gambar. */
type Butir = { judul: string; ket: string; gambar?: GambarGaleri }

const judulBagian = "text-2xl font-semibold tracking-tight"

/** Case study UI/UX. Bagian yang belum diisi tidak ditampilkan. */
export function KasusUiux({ proyek, lang }: { proyek: Proyek; lang: Locale }) {
  const t = dictionaries[lang]
  const di = (tempat: TempatGambar) => proyek.galeri.filter((g) => (g.tempat ?? "layar") === tempat)
  const barisDari = (bagian: BagianKasus) =>
    (proyek.kasus?.[bagian]?.[lang] ?? "").split(/\r?\n/).map((b) => b.trim()).filter(Boolean)
  const butir = (tempat: "keputusan" | "proses"): Butir[] => [
    ...di(tempat).map((g) => ({ judul: g.judul?.[lang] ?? "", ket: g.ket[lang], gambar: g })),
    ...barisDari(tempat).map((b) => {
      const [judul, ...ket] = b.replace(/^- /, "").split(": ")
      const isi = ket.join(": ")
      return { judul, ket: isi.charAt(0).toUpperCase() + isi.slice(1) }
    }),
  ]
  const keputusan = butir("keputusan")
  const proses = butir("proses")
  const layar = di("layar")
  const barisLayar = barisDari("layar")

  const teks = (bagian: BagianKasus) => {
    const baris = barisDari(bagian)
    if (!baris.length) return null
    return (
      <Reveal className="space-y-4 border-t py-8 last:pb-0">
        <h2 className={judulBagian}>{t.kasus[bagian]}</h2>
        <TeksCerita baris={baris} />
      </Reveal>
    )
  }

  return (
    <>
      {teks("masalah")}
      {teks("bagianSaya")}

      {keputusan.length > 0 && (
        <section className="border-t py-8 last:pb-0">
          <h2 className={judulBagian}>{t.kasus.keputusan}</h2>
          <ol className="mt-6 space-y-12">
            {keputusan.map(({ judul, ket, gambar: g }, i) => (
              <Reveal as="li" key={i}>
                <p aria-hidden className="text-sm font-bold text-primary tabular-nums">
                  {nomor(i + 1)}
                </p>
                {judul && <h3 className="mt-1 text-xl font-semibold tracking-tight">{judul}</h3>}
                {ket && <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">{ket}</p>}
                {g && <BisaDiperbesar gambar={g} nama={judul || proyek.nama} tutup={t.tutupGambar} className="mt-5 bg-muted">
                  <Image
                    src={g.src}
                    alt={judul || `${t.kasus.keputusan} ${i + 1}`}
                    width={g.width}
                    height={g.height}
                    sizes="(min-width: 1152px) 728px, 100vw"
                    // Layar HP yang tegak dibatasi tingginya, supaya tidak memenuhi halaman.
                    className={cn("h-auto w-full", g.height > g.width && "mx-auto my-6 max-h-[36rem] w-auto max-w-[80%] rounded-xl")}
                  />
                </BisaDiperbesar>}
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      {proses.length > 0 && (
        <section className="border-t py-8 last:pb-0">
          <h2 className={judulBagian}>{t.kasus.proses}</h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {proses.map(({ judul, ket, gambar: g }, i) => (
                <li key={i} className={cn(!g && "rounded-2xl border px-5 pt-2 pb-5")}>
                  {g && <BisaDiperbesar gambar={g} nama={judul || proyek.nama} tutup={t.tutupGambar} className="bg-muted">
                    <Image
                      src={g.src}
                      alt={judul || `${t.kasus.proses} ${i + 1}`}
                      width={g.width}
                      height={g.height}
                      sizes="(min-width: 640px) 356px, 100vw"
                      className="aspect-[4/3] w-full object-contain"
                    />
                  </BisaDiperbesar>}
                  <p aria-hidden className="mt-3 text-sm text-muted-foreground tabular-nums">
                    {nomor(i + 1)} / {nomor(proses.length)}
                  </p>
                  {judul && <h3 className="mt-1 font-semibold">{judul}</h3>}
                  {ket && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{ket}</p>}
                </li>
              ))}
            </ol>
        </section>
      )}

      {layar.length > 0 ? (
        <Galeri gambar={layar} judul={t.kasus.layar} nama={proyek.nama} lang={lang}>
          {barisLayar.length > 0 && (
            <div className="mt-4">
              <TeksCerita baris={barisLayar} />
            </div>
          )}
        </Galeri>
      ) : (
        teks("layar")
      )}
      {teks("hasil")}
    </>
  )
}
