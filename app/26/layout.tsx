import type { Metadata } from "next"
import { Geist_Mono } from "next/font/google"
import { Providers } from "@/components/layout/providers"
import { satoshi } from "@/lib/font"
import "../globals.css"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: LayoutProps<"/26">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${satoshi.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans">
        <Providers>
          <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
        </Providers>
      </body>
    </html>
  )
}
