import Link from "next/link"
import { Suspense, ViewTransition } from "react"
import { CentangBiru } from "@/components/centang-biru"
import { LangSwitch } from "@/components/layout/lang-switch"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Avatar } from "@/components/ui/avatar"
import { GarisLatar } from "@/components/ui/garis-latar"
import { dictionaries } from "@/content/site"
import { alamatDepan } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLocale } from "@/lib/page"

/** Layar sebelum portofolio: tanpa menu. Gayanya di globals.css (.depan). */
export default async function DepanLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = getLocale((await params).lang)
  const { foto, nama } = (await getIsi()).beranda

  return (
    <div className="depan relative isolate flex min-h-dvh flex-1 flex-col">
      <GarisLatar penuh />
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-6 lg:px-8">
        <Link href={alamatDepan(lang)} className="flex min-w-0 items-center gap-2 rounded-full border bg-muted p-px pr-3">
          <Avatar src={foto.src} />
          <span className="truncate text-sm font-semibold tracking-tight">{nama}</span>
          <CentangBiru />
        </Link>
        <div className="flex shrink-0 items-center">
          <Suspense>
            <LangSwitch lang={lang} label={dictionaries[lang].pilihBahasa} />
          </Suspense>
          <ThemeToggle label={dictionaries[lang].gantiTema} />
        </div>
      </header>
      <main id="konten" className="flex flex-1 flex-col">
        <Suspense>
          <ViewTransition>{children}</ViewTransition>
        </Suspense>
      </main>
    </div>
  )
}
