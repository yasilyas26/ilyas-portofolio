import { ArrowUpRight, Download } from "lucide-react"
import { LogoGmail } from "@/components/logo-gmail"
import { Merek } from "@/components/merek"
import { Reveal } from "@/components/ui/reveal"
import { TautanEmail } from "@/components/ui/tautan-email"
import { daftarCv } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { daftarSosmed, getIsi } from "@/lib/isi"

/** Ajakan kerja sama dan tautan kontak di beranda. */
export async function BagianKontak({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { kontak } = await getIsi()
  const cv = daftarCv(kontak).filter((c) => c.href)

  return (
    <section
      id="kontak"
      className="mx-auto max-w-6xl px-4 py-28 sm:px-6 lg:px-8"
    >
      <Reveal className="flex flex-col gap-6 border-t pt-12 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {kontak.judul[lang]}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">{kontak.pesan[lang]}</p>
        </div>
        <div className="flex flex-col gap-3 self-start sm:shrink-0 sm:items-end sm:self-auto">
          <TautanEmail
            email={kontak.email}
            className="inline-flex items-center gap-3 rounded-full bg-primary py-2 pr-6 pl-2 text-sm font-bold break-all text-primary-foreground transition-opacity hover:opacity-90"
          >
            {/* Alas putih supaya warna logonya tetap jelas di atas ungu. */}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white">
              <LogoGmail className="w-4.5" />
            </span>
            {kontak.email}
            <ArrowUpRight aria-hidden className="size-4 shrink-0" />
          </TautanEmail>
          {cv.length > 0 && (
            <ul aria-label={t.unduhCv} className="flex flex-wrap items-center gap-2 sm:max-w-80 sm:justify-end">
              {cv.map(({ nama, href, file }) => (
                <li key={nama}>
                  <a
                    href={href}
                    download={file}
                    className="inline-flex items-center gap-2.5 rounded-full border bg-muted py-1.5 pr-4 pl-1.5 text-sm font-bold transition-colors hover:border-primary"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-black">
                      <Download aria-hidden className="size-4" />
                    </span>
                    CV {nama}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <ul className="flex flex-wrap items-center gap-2">
            {daftarSosmed(kontak).map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border bg-muted py-1.5 pr-4 pl-1.5 text-sm font-bold transition-colors hover:border-primary"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white">
                    <Merek name={s.label} className="size-4" />
                  </span>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
