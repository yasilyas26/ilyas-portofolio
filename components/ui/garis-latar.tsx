import { cn } from "@/lib/utils"

/**
 * Garis tegak di latar. Di beranda hanya di pinggir, di luar kolom isi. `penuh`: tersebar selebar layar,
 * dipakai di onboarding. Pola tiap garis diatur di globals.css (.garis-latar).
 */
export function GarisLatar({ penuh }: { penuh?: boolean }) {
  return (
    <div aria-hidden className={cn("garis-latar", penuh && "garis-penuh")}>
      {Array.from({ length: penuh ? 11 : 6 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  )
}
