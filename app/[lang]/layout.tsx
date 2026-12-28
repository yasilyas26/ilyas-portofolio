import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { GulirKembali } from "@/components/gulir-kembali"
import { HitungKunjungan } from "@/components/hitung-kunjungan"
import { KabarBaru } from "@/components/kabar-baru"
import { Providers } from "@/components/layout/providers"
import { Preloader } from "@/components/preloader"
import { dictionaries, isLocale, locales } from "@/content/site"
import { kelasFont } from "@/lib/font"
import { getIsi } from "@/lib/isi"
import { SITUS } from "@/lib/situs"
import "../globals.css"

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
  const { font } = (await getIsi()).tampilan

  return (
    <html
      lang={lang === "en" ? "en-GB" : lang}
      suppressHydrationWarning
      // Dipilih di /26, dipakai --font-sans di globals.css.
      style={{ "--font-situs": `var(--font-${font})` } as React.CSSProperties}
      className={`${kelasFont} antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        {/* Dijalankan sebelum render: tandai JS aktif untuk animasi saat scroll. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        <HitungKunjungan />
        <Suspense>
          <GulirKembali />
        </Suspense>
        <Providers>
          <a
            href="#konten"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            {t.langsungKeKonten}
          </a>
          <Preloader>{children}</Preloader>
          <KabarBaru {...t.kabarBaru} />
        </Providers>
      </body>
    </html>
  )
}
