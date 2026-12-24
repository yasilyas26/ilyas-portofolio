import Link from "next/link"
import { Suspense } from "react"
import { Avatar } from "@/components/ui/avatar"
import { ScrollLink } from "@/components/ui/scroll-link"
import { dictionaries, type Locale } from "@/content/site"
import { alamat } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { LangSwitch } from "./lang-switch"
import { NavLinks, NavMenu } from "./nav-links"
import { ThemeToggle } from "./theme-toggle"
import { TANPA_ANIMASI } from "@/lib/transisi"

export async function Navbar({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { foto, panggilan } = (await getIsi()).beranda

  return (
    <header className="navbar-vt fixed inset-x-0 top-0 z-50">
      <nav
        aria-label={t.utama}
        className="navbar-isi relative isolate mx-auto flex h-20 max-w-6xl items-center px-4 sm:px-6 lg:px-8"
      >
        <Link
          prefetch
          href={alamat(lang)}
          transitionTypes={TANPA_ANIMASI}
          className="relative z-10 flex items-center gap-2 rounded-full border bg-muted p-px pr-3 transition-colors duration-300 in-data-digulir:border-transparent in-data-digulir:bg-transparent"
        >
          <Avatar src={foto.src} />
          <span className="font-semibold tracking-tight">{panggilan}</span>
          <svg aria-hidden viewBox="0 0 24 24" className="-ml-0.5 size-[1.125rem] shrink-0">
            <path
              fill="#1d9bf0"
              d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
            />
            <path d="m8.5 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <Suspense>
          <NavLinks lang={lang} />
        </Suspense>
        <div className="relative z-10 ml-auto flex items-center">
          <Suspense>
            <LangSwitch lang={lang} label={t.pilihBahasa} />
          </Suspense>
          <span className="max-md:hidden">
            <ThemeToggle label={t.gantiTema} />
          </span>
          <Suspense>
            <NavMenu lang={lang} />
            <ScrollLink
              target="kontak"
              lang={lang}
              className="ml-1 rounded-full bg-foreground px-4 py-2 text-sm font-bold whitespace-nowrap text-background transition-opacity hover:opacity-85 max-md:hidden lg:px-5"
            >
              {t.hubungiSaya}
            </ScrollLink>
          </Suspense>
        </div>
      </nav>
    </header>
  )
}
