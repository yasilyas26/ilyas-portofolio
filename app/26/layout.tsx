import type { Metadata } from "next"
import { Suspense } from "react"
import { Providers } from "@/components/layout/providers"
import { adminSiap, sudahMasuk } from "@/lib/admin"
import { bacaChangelog } from "@/lib/changelog"
import { kelasFont } from "@/lib/font"
import { bacaIsi } from "@/lib/isi"
import { bacaKunjungan } from "@/lib/kunjungan"
import { bacaLogoKhusus, gabungLogo } from "@/lib/logo-khusus"
import { bacaProyek } from "@/lib/proyek"
import { bisaMenyimpan } from "@/lib/simpanan"
import { SITUS } from "@/lib/situs"
import { FormMasuk } from "./form-masuk"
import { latarPanel } from "./gaya"
import { LogoTeknologi } from "./isian-teknologi"
import { Konfirmasi } from "./konfirmasi"
import { Panel } from "./panel"
import "../globals.css"

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
}

async function IsiPanel() {
  const masuk = await sudahMasuk()
  if (!adminSiap())
    return (
      <p className="text-muted-foreground">
        Akun admin belum diatur. Jalankan{" "}
        <code className="font-mono text-foreground">npm run admin:setup</code> di
        terminal, lalu nyalakan ulang server.
      </p>
    )
  if (!masuk)
    return (
      <Konfirmasi>
        <FormMasuk />
      </Konfirmasi>
    )
  const [proyek, isi, kunjungan, changelog, khusus] = await Promise.all([
    bacaProyek(),
    bacaIsi(),
    bacaKunjungan(),
    bacaChangelog(),
    bacaLogoKhusus(),
  ])
  const logo = gabungLogo(
    [...proyek.flatMap((p) => p.teknologi), ...isi.grafis.tools, ...isi.tentang.kelompokSkill.flatMap((k) => k.isi)],
    khusus,
  )
  return (
    <LogoTeknologi value={logo}>
      <Konfirmasi>
        <Panel proyek={proyek} isi={isi} kunjungan={kunjungan} changelog={changelog} siapSimpan={bisaMenyimpan()} situs={SITUS} />
      </Konfirmasi>
    </LogoTeknologi>
  )
}

export default function AdminLayout({ children }: LayoutProps<"/26">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${kelasFont} antialiased`}
    >
      <body className={`min-h-dvh font-sans ${latarPanel}`}>
        <Providers>
          <main className="p-3 sm:p-4">
            {/* Di layout, bukan di halaman: isian yang belum disimpan bertahan saat pindah menu atau menyimpan. */}
            <Suspense>
              <IsiPanel />
            </Suspense>
            {children}
          </main>
        </Providers>
      </body>
    </html>
  )
}
