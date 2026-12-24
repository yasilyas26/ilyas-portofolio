import type { Metadata } from "next"
import { Cormorant_Garamond, Geist_Mono } from "next/font/google"
import { notFound } from "next/navigation"
import { Suspense, ViewTransition } from "react"
import { Footer } from "@/components/layout/footer"
import { Navbar } from "@/components/layout/navbar"
import { Providers } from "@/components/layout/providers"
import { dictionaries, isLocale, locales } from "@/content/site"
import { satoshi } from "@/lib/font"
import { getIsi } from "@/lib/isi"
import { SITUS } from "@/lib/situs"
import "../globals.css"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})
/** Serif miring untuk nama di hero. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: "italic",
  weight: "500",
})

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  const { judulSitus, nama, tagline } = (await getIsi()).beranda

  return {
    metadataBase: new URL(SITUS),
    title: { default: judulSitus, template: `%s | ${judulSitus}` },
    description: tagline[lang],
    openGraph: {
      type: "website",
      siteName: nama,
      locale: lang === "id" ? "id_ID" : "en_GB",
    },
    twitter: { card: "summary_large_image" },
  }
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = dictionaries[lang]

  return (
    <html
      lang={lang === "en" ? "en-GB" : lang}
      suppressHydrationWarning
      className={`${satoshi.variable} ${geistMono.variable} ${cormorant.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        {/* Dijalankan sebelum render: tandai JS aktif untuk animasi saat scroll. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <Providers>
          <a
            href="#konten"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            {t.langsungKeKonten}
          </a>
          <Navbar lang={lang} />
          <main id="konten" className="flex-1">
            <Suspense>
              <ViewTransition>{children}</ViewTransition>
            </Suspense>
          </main>
          <Footer lang={lang} />
        </Providers>
      </body>
    </html>
  )
}
