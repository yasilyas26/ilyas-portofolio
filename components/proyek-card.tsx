import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { ViewTransition } from "react"
import { LogoProyek } from "@/components/logo-proyek"
import { Teknologi } from "@/components/teknologi"
import { Gambar } from "@/components/ui/gambar"
import { MagicCard } from "@/components/ui/magic-card"
import type { Proyek } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { alamatProyek } from "@/lib/i18n"
import type { Logo } from "@/lib/logo"

/** Kartu lebar: gambar di kiri, info di kanan. Kartu sempit: gambar di atas, peran dan konteks di bawah nama. */
export function ProyekCard({
  proyek,
  logo,
  lang,
}: {
  proyek: Proyek
  /** Logo berwarna per nama teknologi. Yang tidak ada tampil sebagai teks saja. */
  logo: Record<string, Logo>
  lang: Locale
}) {
  const t = dictionaries[lang]
  const info = [
    { label: t.peran, isi: proyek.peran[lang] },
    { label: t.konteks, isi: proyek.konteks[lang] },
  ].filter((i) => i.isi)

  return (
    <Link
      prefetch
      href={alamatProyek(lang, proyek.id)}
      className="group @container block h-full rounded-2xl"
    >
      <MagicCard>
        <article className="flex h-full flex-col @4xl:grid @4xl:grid-cols-[44%_minmax(0,1fr)]">
          {/* Gambar membesar ke halaman detail. */}
          <ViewTransition name={`proyek-${proyek.id}`} share="auto" default="none">
            <Gambar
              src={proyek.gambar}
              alt={`${t.tampilan} ${proyek.nama}`}
              sizes="(min-width: 1024px) 520px, (min-width: 640px) 50vw, 100vw"
              className="border-0 @4xl:aspect-auto @4xl:h-full"
            />
          </ViewTransition>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
              <div className="flex min-h-9 items-center gap-3">
                <LogoProyek proyek={proyek} className="@max-4xl:size-11" />
                <div className="min-w-0">
                  <h3 className="text-2xl font-medium tracking-tight break-words">{proyek.nama}</h3>
                  {info.length > 0 && (
                    <p className="text-sm text-muted-foreground @4xl:hidden">
                      {info.map((i) => i.isi).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
              <p className="line-clamp-3 text-muted-foreground">{proyek.ringkasan[lang]}</p>
              {proyek.teknologi.length > 0 && (
                <Teknologi daftar={proyek.teknologi} logo={logo} label={t.teknologi} />
              )}
              {info.length > 0 && (
                <dl className="space-y-1 text-sm @max-4xl:hidden">
                  {info.map(({ label, isi }) => (
                    <div key={label} className="flex gap-2">
                      <dt className="shrink-0 text-muted-foreground">{label}:</dt>
                      <dd>{isi}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="flex items-center justify-between gap-4 border-t bg-muted px-5 py-3 text-sm sm:px-6">
              <span className="flex flex-wrap gap-2">
                {proyek.kategori.map((k) => (
                  <span
                    key={k}
                    className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground"
                  >
                    {k}
                  </span>
                ))}
              </span>
              <span className="flex shrink-0 items-center gap-2 font-medium">
                {t.lihatDetail}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </div>
          </div>
        </article>
      </MagicCard>
    </Link>
  )
}
