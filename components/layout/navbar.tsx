import { Suspense } from "react"
import { CentangBiru } from "@/components/centang-biru"
import { Avatar } from "@/components/ui/avatar"
import { ScrollLink } from "@/components/ui/scroll-link"
import { TautanHero } from "@/components/ui/tautan-hero"
import { dictionaries, type Locale } from "@/content/site"
import { getIsi } from "@/lib/isi"
import { LangSwitch } from "./lang-switch"
import { NavLinks, NavMenu } from "./nav-links"
import { ThemeToggle } from "./theme-toggle"

export async function Navbar({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { foto, panggilan } = (await getIsi()).beranda

  return (
    <header className="navbar-vt fixed inset-x-0 top-0 z-50">
      <nav
        aria-label={t.utama}
        className="navbar-isi relative isolate mx-auto flex h-20 max-w-6xl items-center px-4 sm:px-6 lg:px-8"
      >
        <TautanHero
          lang={lang}
          className="relative z-10 flex items-center gap-2 rounded-full border bg-muted p-px pr-3 transition-colors duration-300 in-data-digulir:border-transparent in-data-digulir:bg-transparent"
        >
          <Avatar src={foto.src} />
          <span className="font-semibold tracking-tight">{panggilan}</span>
          <CentangBiru />
        </TautanHero>
        <Suspense>
          <NavLinks lang={lang} />
        </Suspense>
        <div className="relative z-10 ml-auto flex items-center">
          {/* Di HP, bahasa dan tema ada di dalam laci menu. */}
          <span className="flex items-center max-md:hidden">
            <Suspense>
              <LangSwitch lang={lang} label={t.pilihBahasa} />
            </Suspense>
            <ThemeToggle label={t.gantiTema} />
          </span>
          <Suspense>
            <NavMenu lang={lang} />
            <ScrollLink
              target="kontak"
              lang={lang}
              className="ml-1 rounded-full bg-foreground px-4 py-2 text-sm font-bold whitespace-nowrap text-background transition-opacity hover:opacity-85 max-md:hidden lg:px-5 pointer-coarse:py-3"
            >
              {t.hubungiSaya}
            </ScrollLink>
          </Suspense>
        </div>
      </nav>
    </header>
  )
}
