import { IkonLogo } from "@/components/ikon-logo"
import type { Logo } from "@/lib/logo"

/**
 * Daftar teknologi. HP: logo dalam lingkaran yang saling menumpuk, latarnya warna muda dari mereknya. Layar lebar: logo dan namanya.
 * Yang logonya tidak ada selalu tampil dengan nama.
 */
export function Teknologi({
  daftar,
  logo,
  label,
  className = "",
}: {
  daftar: string[]
  logo: Record<string, Logo>
  /** Nama daftar untuk pembaca layar, kalau tidak ada judul di dekatnya. */
  label?: string
  className?: string
}) {
  return (
    <ul aria-label={label} className={`flex flex-wrap gap-y-2 max-sm:-space-x-2 sm:gap-x-2 ${className}`}>
      {daftar.map((nama) => {
        const l = logo[nama]
        return (
        <li
          key={nama}
          title={nama}
          // Bagian terakhir adalah warna utama mereknya.
          style={{ "--merek": (l && typeof l !== "string" && l.at(-1)?.warna) || "currentColor" } as React.CSSProperties}
          className={`flex h-10 items-center gap-2 rounded-full bg-foreground/10 text-xs font-medium max-sm:bg-[color-mix(in_srgb,var(--merek)_24%,var(--background))] ring-2 ring-background sm:h-8 sm:px-3 sm:ring-0 ${
            l ? "max-sm:w-10 max-sm:justify-center" : "px-3"
          }`}
        >
          {l && <IkonLogo logo={l} className="size-5 shrink-0 sm:size-4" />}
          <span className={l ? "max-sm:sr-only" : ""}>{nama}</span>
        </li>
        )
      })}
    </ul>
  )
}
