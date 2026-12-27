import Link from "next/link"
import { dictionaries, type Locale } from "@/content/site"
import { alamat } from "@/lib/i18n"
import { TANPA_ANIMASI } from "@/lib/transisi"

// Bentuk map bagian depan. Sama dengan clip-path .galat-kaca di globals.css.
const MAP =
  "M14 0H62c7 0 12 2 17 8l10 10c4 4 8 6 14 6H248a14 14 0 0 1 14 14V136a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14V14A14 14 0 0 1 14 0Z"

/** Map kaca dengan isi yang menyembul dari dalamnya. Gayanya di globals.css (.galat-map). */
export function MapGalat({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden className="galat-map">
      <div className="galat-belakang" />
      {children}
      <div className="galat-depan">
        <div className="galat-kaca" />
        <svg viewBox="0 0 262 150" fill="none" className="absolute inset-0 overflow-visible">
          <path d={MAP} stroke="#fff" strokeOpacity="0.35" />
        </svg>
      </div>
      <svg viewBox="0 0 48 48" className="galat-silang">
        <path d="m13 13 22 22M35 13 13 35" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export function Galat({
  lang,
  kode,
  judul,
  pesan,
  children,
}: {
  lang: Locale
  kode: string
  judul: string
  pesan: string
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-32 pb-28 text-center sm:px-6 lg:px-8">
      <MapGalat>
        <div className="galat-kode">
          {[...kode].map((angka, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {angka}
            </span>
          ))}
        </div>
      </MapGalat>
      <h1 className="mt-10 text-4xl font-semibold tracking-tighter text-balance sm:text-5xl">
        <span className="sr-only">{kode}. </span>
        {judul}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-balance text-muted-foreground">{pesan}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {children}
        <Link
          href={alamat(lang)}
          transitionTypes={TANPA_ANIMASI}
          className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {dictionaries[lang].kembali}
        </Link>
      </div>
    </div>
  )
}
