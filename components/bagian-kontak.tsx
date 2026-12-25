import { ArrowUpRight, Download } from "lucide-react"
import { LogoGmail } from "@/components/logo-gmail"
import { Merek } from "@/components/merek"
import { Reveal } from "@/components/ui/reveal"
import { TautanEmail } from "@/components/ui/tautan-email"
import { dictionaries, type Locale } from "@/content/site"
import { daftarSosmed, getIsi } from "@/lib/isi"

/** Ajakan kerja sama dan tautan kontak di beranda. */
export async function BagianKontak({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { kontak } = await getIsi()

  return (
    <section
      id="kontak"
      className="mx-auto max-w-6xl px-4 py-28 sm:px-6 lg:px-8"
    >
      <Reveal className="flex flex-col gap-6 border-t pt-12 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {kontak.judul[lang]}
          </h2>
          <p className="mt-3 text-lg text-muted-foreground">{kontak.pesan[lang]}</p>
        </div>
        <div className="flex flex-col gap-3 self-start md:items-end md:self-auto">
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
          <ul className="flex flex-wrap items-center gap-2">
            {kontak.cv && (
              <li>
                <a
                  href={kontak.cv}
                  download="CV.pdf"
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-muted"
                >
                  <Download aria-hidden className="size-4" />
                  {t.unduhCv}
                </a>
              </li>
            )}
            {daftarSosmed(kontak).map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Merek name={s.label} className="size-4" />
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
