import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { ViewTransition } from "react"
import { IkonLogo } from "@/components/ikon-logo"
import { LogoProyek } from "@/components/logo-proyek"
import { Gambar } from "@/components/ui/gambar"
import type { Proyek } from "@/content/proyek"
import { dictionaries, type Locale } from "@/content/site"
import { alamatProyek } from "@/lib/i18n"
import type { Logo } from "@/lib/logo"
import { cn } from "@/lib/utils"

// Teknologi yang logonya ditampilkan. Sisanya jadi angka, misalnya +2.
const MAKS_LOGO = 4

function Kategori({ label, daftar, className }: { label: string; daftar: string[]; className: string }) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {daftar.map((k) => (
        <li key={k} className="rounded-full bg-foreground/10 px-3 py-1 text-xs font-medium">
          {k}
        </li>
      ))}
    </ul>
  )
}

/**
 * Kartu proyek di beranda berbentuk map di depan gambar. Saat disorot, map naik dan menampilkan
 * ringkasan. Di layar sentuh ringkasannya selalu terbuka. Di kartu sempit konteksnya tidak tampil,
 * logo pindah ke samping nama, dan kategori ke baris teknologi. Gerakannya di globals.css (.map-proyek).
 */
export function ProyekFolder({
  proyek,
  logo,
  lang,
}: {
  proyek: Proyek
  /** Logo berwarna per nama teknologi. */
  logo: Record<string, Logo>
  lang: Locale
}) {
  const t = dictionaries[lang]
  const berlogo = proyek.teknologi.filter((nama) => logo[nama]).slice(0, MAKS_LOGO)
  const sisa = proyek.teknologi.length - berlogo.length

  return (
    <Link
      prefetch
      href={alamatProyek(lang, proyek.id)}
      className="map-proyek group block rounded-[2rem] border bg-(--map) p-1.5 shadow-lg shadow-black/5"
    >
      <article className="@container relative overflow-hidden rounded-[1.625rem]">
        {/* Gambar membesar ke halaman detail. */}
        <ViewTransition name={`proyek-${proyek.id}`} share="auto" default="none">
          <Gambar
            src={proyek.gambar}
            alt={`${t.tampilan} ${proyek.nama}`}
            sizes="(min-width: 1152px) 540px, (min-width: 640px) 50vw, 100vw"
            className="border-0"
          />
        </ViewTransition>

        <div className="map-isi">
          <div className="flex h-10">
            <p className="flex min-w-0 flex-1 items-end truncate rounded-tl-3xl bg-(--map) pl-4 text-sm text-muted-foreground sm:pl-5">
              <span className="truncate">
                {proyek.peran[lang] || proyek.konteks[lang]}
                {proyek.peran[lang] && proyek.konteks[lang] && (
                  <span className="@max-md:hidden"> · {proyek.konteks[lang]}</span>
                )}
              </span>
            </p>
            {/* Lengkung turun di ujung tab. Mundur 1px supaya tidak ada celah. */}
            <svg aria-hidden viewBox="0 0 50 40" className="-ml-px h-10 w-[3.125rem] shrink-0 fill-(--map)">
              <path d="M0 0h4c10 0 16 5 20 13l6 14c4 9 10 13 20 13H0z" />
            </svg>
            <span className="mr-3 grid h-8 w-12 shrink-0 place-items-center rounded-full bg-(--map) transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <ArrowUpRight aria-hidden className="size-4" />
            </span>
          </div>

          <div className="-mt-px rounded-tr-3xl bg-(--map) px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="flex items-center justify-between gap-3 pt-1">
              <h3 className="truncate text-2xl leading-9 font-medium tracking-tight">{proyek.nama}</h3>
              <LogoProyek proyek={proyek} className="size-8 @md:hidden" />
            </div>

            <div className="map-rincian">
              <div className="min-h-0 overflow-hidden">
                <p className="mt-3 line-clamp-3 border-t pt-3 text-muted-foreground">{proyek.ringkasan[lang]}</p>
                <Kategori label={t.kategori} daftar={proyek.kategori} className="mt-3 @max-md:hidden" />
              </div>
            </div>

            <div className="mt-3 flex min-h-12 flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t pt-3 @md:pt-2">
              <ul aria-label={t.teknologi} className="flex items-center">
                {berlogo.map((nama) => (
                  <li
                    key={nama}
                    title={nama}
                    className="-ml-2 grid size-9 place-items-center rounded-full border-2 border-(--map) bg-foreground text-background first:ml-0"
                  >
                    <IkonLogo logo={logo[nama]} className="size-4" />
                    <span className="sr-only">{nama}</span>
                  </li>
                ))}
                {sisa > 0 && (
                  <li className="text-sm font-medium first:ml-0 not-first:ml-2">
                    {berlogo.length > 0 ? `+${sisa}` : proyek.teknologi.join(", ")}
                  </li>
                )}
              </ul>
              <LogoProyek proyek={proyek} className="@max-md:hidden" />
              <Kategori label={t.kategori} daftar={proyek.kategori} className="self-center @md:hidden" />
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
