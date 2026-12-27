import Image from "next/image"
import type { Proyek } from "@/content/proyek"
import { cn } from "@/lib/utils"

/** Logo di samping nama proyek. Tidak tampil kalau proyeknya belum punya logo. */
export function LogoProyek({ proyek, className }: { proyek: Pick<Proyek, "logo">; className?: string }) {
  if (!proyek.logo) return null
  return (
    <span className={cn("relative inline-block size-9 shrink-0", className)}>
      <Image src={proyek.logo} alt="" fill sizes="64px" className="object-contain" />
    </span>
  )
}
