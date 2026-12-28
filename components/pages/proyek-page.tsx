import { ArrowLeft, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ViewTransition } from "react"
import { Galeri } from "@/components/galeri"
import { ProyekKecil } from "@/components/proyek-kecil"
import { Teknologi } from "@/components/teknologi"
import { BlurFade } from "@/components/ui/blur-fade"
import { LogoProyek } from "@/components/logo-proyek"
import { Gambar } from "@/components/ui/gambar"
import { Reveal } from "@/components/ui/reveal"
import { SplitText } from "@/components/ui/split-text"
import { dictionaries, type Locale } from "@/content/site"
import { TautanSemua } from "@/components/ui/tautan-semua"
import { alamat } from "@/lib/i18n"
import { getLogo } from "@/lib/logo-khusus"
import { getSatuProyek } from "@/lib/proyek"
import { TANPA_ANIMASI } from "@/lib/transisi"

/** Teks cerita: "## " jadi subjudul, "- " jadi daftar, sisanya paragraf. */
function Cerita({ teks }: { teks: string }) {
  const bagian = teks.split(/^## /m).map((b) => b.trim()).filter(Boolean)
  const berjudul = /^## /m.test(teks)

  return bagian.map((isi, n) => {
    const baris = isi.split(/\r?\n/).map((b) => b.trim()).filter(Boolean)
    // Bagian pertama tanpa "## " adalah pembuka.
    const judul = berjudul && (n > 0 || teks.trimStart().startsWith("## ")) ? baris.shift() : null
    const butir = baris.filter((b) => b.startsWith("- "))
    return (
      <Reveal key={n} className="space-y-4 border-t py-8 last:pb-0">
        {judul && <h2 className="text-2xl font-semibold tracking-tight">{judul}</h2>}
        <div className="max-w-prose space-y-4 leading-relaxed text-muted-foreground">
          {baris
            .filter((b) => !b.startsWith("- "))
            .map((b) => (
              <p key={b}>{b}</p>
            ))}
          {butir.length > 0 && (
            <ul className="list-disc space-y-3 pl-5 marker:text-primary">
              {butir.map((b) => (
                <li key={b}>{b.slice(2)}</li>
              ))}
            </ul>
          )}
        </div>
      </Reveal>
    )
  })
}

export async function ProyekPage({ lang, id }: { lang: Locale; id: string }) {
  const hasil = await getSatuProyek(id)
  if (!hasil) notFound()
  const { proyek, lain } = hasil
  const t = dictionaries[lang]
  const info = [
    { label: t.peran, isi: proyek.peran[lang] },
    { label: t.konteks, isi: proyek.konteks[lang] },
    { label: t.status, isi: proyek.status && t.pilihanStatus[proyek.status] },
  ].filter((i) => i.isi)

  return (
    <article className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
      <Link
        prefetch
        href={alamat(lang, "proyek")}
        transitionTypes={TANPA_ANIMASI}
        className="-my-3 inline-flex items-center gap-2 py-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {t.semuaProyek}
      </Link>

      <h1 className="mt-6 flex items-center gap-4 text-4xl font-semibold tracking-tighter sm:text-5xl">
        <LogoProyek proyek={proyek} className="size-12 sm:size-14" />
        <span className="min-w-0 break-words">
          <SplitText text={proyek.nama} delay={0.1} step={0.04} />
        </span>
      </h1>

      {/* Layar lebar: gambar dan cerita di kiri, info menempel di kanan. HP dan tablet: gambar, info, cerita. */}
      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        <ViewTransition name={`proyek-${proyek.id}`} share="auto" default="none">
          <Gambar
            src={proyek.gambar}
            alt={`${t.tampilan} ${proyek.nama}`}
            preload
            sizes="(min-width: 1152px) 728px, 100vw"
            className="rounded-2xl"
          />
        </ViewTransition>

        <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BlurFade delay={0.25} className="space-y-6 rounded-2xl border p-6 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-8 sm:max-lg:space-y-0 lg:sticky lg:top-24">
            <div className="space-y-6">
              <p className="leading-relaxed">{proyek.ringkasan[lang]}</p>
              <a
                href={proyek.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {/^https?:\/\/([\w-]+\.)?figma\.com\//.test(proyek.href) ? t.bukaPrototipe : t.bukaSitus}
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </div>
            <dl className="space-y-5 border-t pt-6 text-sm sm:max-lg:border-t-0 sm:max-lg:border-l sm:max-lg:pt-0 sm:max-lg:pl-8">
              <div>
                <dt className="text-muted-foreground">{t.kategori}</dt>
                <dd className="mt-1 text-primary">{proyek.kategori.join(", ")}</dd>
              </div>
              {info.map(({ label, isi }) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-1">{isi}</dd>
                </div>
              ))}
              {proyek.teknologi.length > 0 && (
                <div>
                  <dt className="text-muted-foreground">{t.teknologi}</dt>
                  <dd className="mt-2">
                    <Teknologi daftar={proyek.teknologi} logo={await getLogo(proyek.teknologi)} />
                  </dd>
                </div>
              )}
            </dl>
          </BlurFade>
        </aside>

        <div>
          <Cerita teks={proyek.cerita[lang]} />
          {proyek.galeri.length > 0 && <Galeri proyek={proyek} lang={lang} />}
        </div>
      </div>

      {lain.length > 0 && (
        <section className="mt-16 border-t pt-10">
          <Reveal className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">{t.proyekLain}</h2>
            <TautanSemua href={alamat(lang, "proyek")}>{t.lihatSemua}</TautanSemua>
          </Reveal>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {lain.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <ProyekKecil proyek={p} lang={lang} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
