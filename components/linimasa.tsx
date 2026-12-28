import { Lipat } from "@/components/ui/lipat"
import { Reveal } from "@/components/ui/reveal"
import type { Kegiatan } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"

/** Linimasa berjudul: yang teratas tampil, sisanya dibuka lewat tombol. Titik dan garis di globals.css. */
export function Linimasa({
  judul,
  daftar,
  lang,
}: {
  judul: string
  daftar: Kegiatan[]
  lang: Locale
}) {
  if (!daftar.length) return null
  const t = dictionaries[lang]
  const isi = (
    <ol>
      {daftar.map((k, i) => (
        <Reveal
          as="li"
          key={i}
          delay={(i % 2) * 0.15}
          className={k.berjalan ? "linimasa linimasa-berjalan" : "linimasa"}
        >
          <h3 className="text-xl font-medium tracking-tight min-[44rem]:max-lg:text-lg">{k.tempat}</h3>
          {k.peran.map((p, n) => (
            <div key={n} className="mt-1 not-first-of-type:mt-3">
              <p>{p.posisi[lang]}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {k.kota[lang]}
                {k.kota[lang] && p.waktu[lang] && " · "}
                {/* Tanggalnya turun utuh ke baris baru. */}
                <span className="whitespace-nowrap">{p.waktu[lang]}</span>
              </p>
            </div>
          ))}
        </Reveal>
      ))}
    </ol>
  )

  return (
    <section>
      <Reveal className="mb-10">
        <h2 className="text-3xl font-semibold tracking-tight min-[44rem]:text-2xl xl:text-3xl">{judul}</h2>
      </Reveal>
      {daftar.length > 2 ? (
        <Lipat buka={`${t.lihatSemua} (${daftar.length})`} tutup={t.lebihSedikit}>
          {isi}
        </Lipat>
      ) : (
        isi
      )}
    </section>
  )
}
