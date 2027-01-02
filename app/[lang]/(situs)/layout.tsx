import { redirect } from "next/navigation"
import { Suspense, ViewTransition } from "react"
import { KursorSaya } from "@/components/kursor-saya"
import { Footer } from "@/components/layout/footer-ui-ux-web"
import { Navbar } from "@/components/layout/navbar-ui-ux-web"
import { alamatDepan } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLocale } from "@/lib/page"

/** Portofolio UI/UX dan web: semua halaman dengan navbar dan footer. */
export default async function SitusLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = getLocale((await params).lang)
  // Dimatikan dari /26: tautan langsung pun kembali ke layar pilihan.
  if (!(await getIsi()).portofolio.uiuxAktif) redirect(alamatDepan(lang))

  return (
    <>
      <Navbar lang={lang} />
      <main id="konten" className="flex-1">
        <Suspense>
          <ViewTransition>{children}</ViewTransition>
        </Suspense>
      </main>
      <Footer lang={lang} />
      <KursorSaya nama="Me" />
    </>
  )
}
