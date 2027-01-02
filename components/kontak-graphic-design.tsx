import { Download } from "lucide-react"
import { Catatan } from "@/components/catatan"
import { FooterGrafis } from "@/components/layout/footer-graphic-design"
import { LogoGmail } from "@/components/logo-gmail"
import { Merek } from "@/components/merek"
import { Stiker } from "@/components/stiker"
import { TautanEmail } from "@/components/ui/tautan-email"
import { daftarCv, type IsiSitus } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { daftarSosmed } from "@/lib/isi"

const PIL =
  "pil-kontak flex min-h-16 items-center justify-center gap-3 rounded-full px-7 text-lg font-bold text-[#17141f] sm:min-h-20 sm:px-12 sm:text-2xl"
const IKON = "grid size-9 shrink-0 place-items-center rounded-full bg-white sm:size-11"

/** Bagian Kontak di portofolio Graphic Designer: kertas catatan di atas pita film, lalu tumpukan tautan dan footer. */
export function KontakGrafis({ lang, kontak }: { lang: Locale; kontak: IsiSitus["kontak"] }) {
  const t = dictionaries[lang]
  const cv = daftarCv(kontak).find((c) => c.href && c.href === kontak.cvGrafis)

  return (
    <>
      <section id="kontak" data-blok="" className="film scroll-mt-16 px-4 text-center sm:px-8">
        <div className="relative mx-auto max-w-6xl">
          <Stiker jenis="hati" className="absolute top-[42%] left-[6%] w-20 -rotate-12 text-(--oranye) max-lg:hidden" />
          <Stiker jenis="kursor" className="absolute right-[8%] bottom-[8%] w-20 rotate-6 text-(--lavender) max-lg:hidden" />
          <Stiker jenis="lingkar" className="absolute top-[48%] right-[14%] w-16 text-(--hijau) max-lg:hidden" />
          <Stiker jenis="kilau" className="absolute bottom-[6%] left-[14%] w-16 text-(--kuning) max-lg:hidden" />
          <h2 data-blok="" className="mx-auto w-fit text-[clamp(2.75rem,10vw,8.5rem)] leading-[0.95] font-black tracking-[-0.06em] text-balance uppercase">{kontak.judul[lang]}</h2>
          <div data-blok="" className="mx-auto mt-14 max-w-md">
            <Catatan
              email={kontak.email}
              judul={t.catatan.judul}
              subjek={t.catatan.subjek}
              contoh={t.catatan.contoh}
              kirim={t.catatan.kirim}
            />
          </div>
        </div>
      </section>
      <section className="overflow-x-clip px-4 py-20 text-center sm:py-28">
        <p data-blok="" className="mx-auto w-fit max-w-xl text-xl leading-snug font-medium text-balance sm:text-2xl">{kontak.pesan[lang]}</p>
        <ul className="mx-auto mt-12 flex max-w-xl flex-col gap-2 sm:mt-16">
          <li data-blok="">
            <TautanEmail email={kontak.email} className={PIL}>
              <span className={IKON}>
                <LogoGmail className="w-5 sm:w-6" />
              </span>
              <span className="min-w-0 break-all max-sm:text-base">{kontak.email}</span>
            </TautanEmail>
          </li>
          {daftarSosmed(kontak).map((s) => (
            <li key={s.label} data-blok="">
              <a href={s.href} target="_blank" rel="noopener noreferrer" className={PIL}>
                <span className={IKON}>
                  <Merek name={s.label} className="size-5" />
                </span>
                {s.label}
              </a>
            </li>
          ))}
          {cv && (
            <li data-blok="">
              <a href={cv.href} download={cv.file} className={PIL}>
                <span className={IKON}>
                  <Download aria-hidden className="size-5" />
                </span>
                {t.unduhCv}
              </a>
            </li>
          )}
        </ul>
      </section>
      <FooterGrafis lang={lang} />
    </>
  )
}
