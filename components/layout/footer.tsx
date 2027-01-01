import Link from "next/link"
import { Suspense } from "react"
import { LogoGmail } from "@/components/logo-gmail"
import { Merek } from "@/components/merek"
import { ScrollLink } from "@/components/ui/scroll-link"
import { TautanEmail } from "@/components/ui/tautan-email"
import { TautanHero } from "@/components/ui/tautan-hero"
import { daftarCv } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { alamat, alamatDepan, alamatProyek } from "@/lib/i18n"
import { daftarSosmed, getIsi } from "@/lib/isi"
import { getProyek } from "@/lib/proyek"
import { TANPA_ANIMASI } from "@/lib/transisi"

// Sisanya lewat tautan "Semua proyek".
const MAKS_PROYEK = 4

export async function tahun() {
  "use cache"
  // Server bisa UTC, jadi tanpa zona waktu tahunnya baru ganti jam 7 pagi WIB.
  return new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date())
}

function Kolom({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{judul}</h2>
      <ul className="mt-4 space-y-3 text-sm font-medium pointer-coarse:mt-2 pointer-coarse:space-y-0 pointer-coarse:[&>li]:flex pointer-coarse:[&_a]:py-2.5">{children}</ul>
    </div>
  )
}

const LUAR = { target: "_blank", rel: "noopener noreferrer" }

export async function Footer({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const proyek = (await getProyek()).slice(0, MAKS_PROYEK)
  const { beranda, kontak: isiKontak } = await getIsi()
  const sosmed = daftarSosmed(isiKontak)
  const gaya = "transition-colors hover:text-primary"

  return (
    <footer className="latar-titik border-t">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="flex">
          {/* Sama dengan ikon tab, lihat app/icon.svg. */}
          <TautanHero
            lang={lang}
            aria-label={t.beranda}
            className="flex items-center gap-3"
          >
            <span aria-hidden className="text-4xl leading-none font-bold tracking-tighter">
              I<span className="text-primary">.</span>
            </span>
            <span className="font-semibold tracking-tight max-sm:hidden">{beranda.nama}</span>
          </TautanHero>
        </div>

        <nav
          aria-label={t.navigasiBawah}
          className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
        >
          <Kolom judul={t.jelajahi}>
            <li>
              <TautanHero lang={lang} className={gaya}>
                {t.beranda}
              </TautanHero>
            </li>
            {(["pengalaman", "tentang", "proyek"] as const).map((b) => (
              <li key={b}>
                {b === "proyek" ? (
                  <Link href={alamat(lang, b)} transitionTypes={TANPA_ANIMASI} className={gaya}>
                    {t[b]}
                  </Link>
                ) : (
                  <Suspense>
                    <ScrollLink target={b} lang={lang} className={gaya}>
                      {t[b]}
                    </ScrollLink>
                  </Suspense>
                )}
              </li>
            ))}
            <li>
              <Link href={alamatDepan(lang)} className={gaya}>
                {t.gantiPortofolio}
              </Link>
            </li>
          </Kolom>
          <Kolom judul={t.proyek}>
            {proyek.map((p) => (
              <li key={p.id}>
                <Link href={alamatProyek(lang, p.id)} className={gaya}>
                  {p.nama}
                </Link>
              </li>
            ))}
            <li>
              <Link href={alamat(lang, "proyek")} transitionTypes={TANPA_ANIMASI} className={gaya}>
                {t.semuaProyek}
              </Link>
            </li>
          </Kolom>
          {sosmed.length > 0 && (
            <Kolom judul={t.sosial}>
              {sosmed.map((k) => (
                <li key={k.label}>
                  <a href={k.href} {...LUAR} className={gaya}>
                    {k.label}
                  </a>
                </li>
              ))}
            </Kolom>
          )}
          <Kolom judul={t.kontak}>
            <li>
              <TautanEmail email={isiKontak.email} className={gaya}>
                Email
              </TautanEmail>
            </li>
            {daftarCv(isiKontak)
              .filter((c) => c.href)
              .map((c) => (
                <li key={c.nama}>
                  <a href={c.href} download={c.file} className={gaya}>
                    CV {c.nama}
                  </a>
                </li>
              ))}
          </Kolom>
        </nav>

        <div className="mt-16 flex flex-col-reverse gap-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {await tahun()} {beranda.nama}. {t.hakCipta}
          </p>
          <ul className="flex items-center gap-5 pointer-coarse:-mx-3 pointer-coarse:gap-0 pointer-coarse:[&_a]:p-3">
            <li>
              <TautanEmail
                email={isiKontak.email}
                aria-label="Email"
                className="block transition-opacity hover:opacity-80"
              >
                <LogoGmail className="size-5" />
              </TautanEmail>
            </li>
            {sosmed.map((k) => (
              <li key={k.label}>
                <a
                  href={k.href}
                  {...LUAR}
                  aria-label={k.label}
                  className="block transition-opacity hover:opacity-80"
                >
                  <Merek name={k.label} className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
