import { IkonLogo } from "@/components/ikon-logo"
import type { BagianLogo } from "@/lib/logo"

/** Daftar teknologi dengan logonya. Yang logonya tidak ada tampil sebagai teks saja. */
export function Teknologi({
  daftar,
  logo,
  className = "",
}: {
  daftar: string[]
  logo: Record<string, BagianLogo[]>
  className?: string
}) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted-foreground ${className}`}>
      {daftar.map((nama) => (
        <li key={nama} className="flex items-center gap-2">
          {logo[nama] && (
            <IkonLogo bagian={logo[nama]} className="size-4 shrink-0 text-foreground" />
          )}
          {nama}
        </li>
      ))}
    </ul>
  )
}
