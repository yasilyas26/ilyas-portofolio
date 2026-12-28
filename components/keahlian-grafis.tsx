import { IkonLogo } from "@/components/ikon-logo"
import { Stiker } from "@/components/stiker"
import type { Logo } from "@/lib/logo"

const WARNA = ["var(--lavender)", "var(--kuning)", "var(--hijau)", "var(--oranye)"]

/** Keahlian dan tools di atas pita film. Gayanya di globals.css (.film). */
export function KeahlianGrafis({
  judul,
  keahlian,
  labelTools,
  tools,
  logoTools,
}: {
  judul: string
  keahlian: string[]
  labelTools: string
  tools: string[]
  logoTools: Record<string, Logo>
}) {
  return (
    <section data-blok="" className="film px-4 text-center sm:px-8">
      <h2 data-blok="" className="mx-auto w-fit text-2xl font-bold tracking-tight sm:text-4xl">{judul}</h2>
      <div className="relative mx-auto mt-10 max-w-6xl sm:mt-14">
        <Stiker jenis="jangkar" className="absolute -top-24 left-0 w-24 -rotate-12 text-(--hijau) max-lg:hidden" />
        <Stiker jenis="putar" className="absolute -top-24 right-4 w-16 rotate-12 text-(--oranye) max-lg:hidden" />
        <ul className="flex flex-wrap items-center justify-center gap-x-3 gap-y-4 sm:gap-x-5">
          {keahlian.map((k, i) => (
            <li
              key={k}
              data-blok=""
              className="rounded-full px-7 py-3 text-[clamp(1.75rem,5.2vw,4.5rem)] leading-none font-bold tracking-[-0.04em] text-[#17141f] sm:px-10 sm:py-5"
              style={{ background: WARNA[i % WARNA.length], rotate: `${[-3, 2, -1.5, 3][i % 4]}deg` }}
            >
              {k}
            </li>
          ))}
        </ul>
      </div>
      {tools.length > 0 && (
        <div data-blok="" className="mt-12 flex flex-wrap items-center justify-center gap-4 sm:mt-16">
          <h3 className="font-medium">{labelTools}</h3>
          <ul className="flex flex-wrap justify-center gap-2 max-[23rem]:gap-1">
            {tools.map((k) => (
              <li key={k} title={k} className="grid min-h-12 min-w-12 place-items-center rounded-2xl bg-white p-2.5 max-[23rem]:min-h-11 max-[23rem]:min-w-11 max-[23rem]:p-2 text-sm font-semibold text-[#17141f]">
                {logoTools[k] ? (
                  <>
                    <IkonLogo logo={logoTools[k]} className="size-7" />
                    <span className="sr-only">{k}</span>
                  </>
                ) : (
                  k
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
