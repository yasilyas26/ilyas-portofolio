import type { DuaBahasa, Kegiatan } from "@/content/isi"
import type { Locale } from "@/content/site"

const WARNA = ["var(--lavender)", "var(--kuning)", "var(--oranye)", "var(--hijau)"]

/** Bagian Pengalaman di portofolio Graphic Designer: pengalaman dan organisasi berdampingan. Barisnya terisi warna saat disorot. Gayanya di globals.css (.baris-kerja). */
export function PengalamanGrafis({ kolom, lang }: { kolom: { judul: DuaBahasa; daftar: Kegiatan[] }[]; lang: Locale }) {
  const terisi = kolom.filter((k) => k.daftar.length > 0)

  return (
    <section
      id="pengalaman"
      className="mx-auto grid max-w-[96rem] scroll-mt-16 gap-x-10 gap-y-20 px-4 pt-8 pb-24 sm:px-8 sm:pb-32 lg:auto-cols-fr lg:grid-flow-col xl:gap-x-16"
    >
      {terisi.map(({ judul, daftar }, n) => (
        <div key={n} className="min-w-0">
          <h2 data-blok="" className="w-fit text-[clamp(2.25rem,4.4vw,4.25rem)] leading-none font-black tracking-[-0.055em] uppercase">
            {judul[lang]}
          </h2>
          <ol className="mt-8 border-t-2 border-foreground sm:mt-10">
            {daftar.map((k, i) => (
              <li
                key={i}
                data-blok=""
                className="baris-kerja border-b-2 border-foreground py-6"
                // Kolom kedua mulai dari warna lain, supaya baris yang bersebelahan tidak sama.
                style={{ "--warna": WARNA[(i + n * 2) % WARNA.length] } as React.CSSProperties}
              >
                <h3 className="text-[clamp(1.625rem,2.5vw,2.25rem)] leading-[1.05] font-bold tracking-[-0.04em] text-balance">{k.tempat}</h3>
                {k.kota[lang] && <p className="mt-1.5 font-medium opacity-75">{k.kota[lang]}</p>}
                <ul className="mt-4 grid gap-3">
                  {k.peran.map((p, m) => (
                    <li key={m} className="flex items-center justify-between gap-x-6 gap-y-2 max-sm:flex-col max-sm:items-start">
                      <span className="text-lg leading-snug font-semibold">{p.posisi[lang]}</span>
                      {p.waktu[lang] && (
                        <span className="flex shrink-0 items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold whitespace-nowrap text-(--latar)">
                          {k.berjalan && <span aria-hidden className="size-2 rounded-full bg-(--hijau)" />}
                          {p.waktu[lang]}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </section>
  )
}
