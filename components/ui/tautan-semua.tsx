import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { TANPA_ANIMASI } from "@/lib/transisi"

/** Tombol garis menuju halaman daftar. */
export function TautanSemua({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      prefetch
      href={href}
      transitionTypes={TANPA_ANIMASI}
      className="group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-muted"
    >
      {children}
      <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
