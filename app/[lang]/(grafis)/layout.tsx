import { Suspense, ViewTransition } from "react"
import { NavbarGrafis } from "@/components/layout/navbar-graphic-design"
import { TiraiAwal } from "@/components/tirai"
import { getLocale } from "@/lib/page"

/** Portofolio Graphic Designer, dengan navbar sendiri. Warnanya di globals.css (.grafis). */
export default async function GrafisLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = getLocale((await params).lang)

  return (
    <div className="depan grafis relative isolate min-h-dvh flex-1">
      <TiraiAwal />
      <NavbarGrafis lang={lang} />
      <main id="konten">
        <Suspense>
          <ViewTransition>{children}</ViewTransition>
        </Suspense>
      </main>
    </div>
  )
}
