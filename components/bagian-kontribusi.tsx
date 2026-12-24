import { Kontribusi } from "@/components/kontribusi"
import { Reveal } from "@/components/ui/reveal"
import { dictionaries, type Locale } from "@/content/site"
import { getKontribusi } from "@/lib/github"
import { getIsi } from "@/lib/isi"

/** Judul dan kalender kontribusi. Tidak tampil kalau GitHub sedang tidak bisa dibaca. */
export async function BagianKontribusi({
  lang,
  className,
  kelasJudul,
}: {
  lang: Locale
  className?: string
  kelasJudul: string
}) {
  const data = await getKontribusi((await getIsi()).kontak.github)
  if (!data) return null
  const nama = new Intl.DateTimeFormat(lang, { month: "short", timeZone: "UTC" })
  const bulan = Array.from({ length: 12 }, (_, b) => nama.format(Date.UTC(2026, b, 1)))

  return (
    <section className={className}>
      <Reveal>
        <h2 className={kelasJudul}>{dictionaries[lang].kontribusi}</h2>
      </Reveal>
      <Reveal className="mt-6">
        <Kontribusi data={data} lang={lang} bulan={bulan} />
      </Reveal>
    </section>
  )
}
