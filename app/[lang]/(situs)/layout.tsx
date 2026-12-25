import { Suspense, ViewTransition } from "react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { getLocale } from "@/lib/page"

/** Portofolio UI/UX dan web: semua halaman dengan navbar dan footer. */
export default async function SitusLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = getLocale((await params).lang)

  return (
    <>
      <Navbar lang={lang} />
      <main id="konten" className="flex-1">
        <Suspense>
          <ViewTransition>{children}</ViewTransition>
        </Suspense>
      </main>
      <Footer lang={lang} />
    </>
  )
}
