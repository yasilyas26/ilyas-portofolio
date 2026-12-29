import { cn } from "@/lib/utils"

/** Gambar piksel: tanda # diisi. */
const PIKSEL = {
  hati: [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."],
  kursor: ["#......", "##.....", "###....", "####...", "#####..", "######.", "####...", "#..##..", "...##.."],
}
const BENTUK = {
  kilau: "M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12Z",
  putar: "M8 4.5v15l12-7.5Z",
}

/** Stiker hiasan portofolio Graphic Designer. Warnanya mengikuti warna teks. */
export function Stiker({ jenis, className }: { jenis: keyof typeof PIKSEL | keyof typeof BENTUK | "lingkar" | "jangkar"; className: string }) {
  if (jenis === "hati" || jenis === "kursor") {
    const baris = PIKSEL[jenis]
    return (
      <svg aria-hidden viewBox={`0 0 ${baris[0].length} ${baris.length}`} fill="currentColor" className={className}>
        <path d={baris.flatMap((b, y) => [...b].map((p, x) => (p === "#" ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
      </svg>
    )
  }
  if (jenis === "lingkar")
    return (
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <circle cx="12" cy="12" r="11" />
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  // Lengkung bezier dengan dua pegangannya, seperti saat memakai pen tool.
  if (jenis === "jangkar")
    return (
      <svg aria-hidden viewBox="0 0 48 28" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <path d="M4 24C10 2 38 2 44 24M6 5h36" />
        <path fill="currentColor" d="M21 2h6v6h-6zM1 21h6v6H1zM41 21h6v6h-6z" />
        <circle cx="5" cy="5" r="2.5" fill="currentColor" />
        <circle cx="43" cy="5" r="2.5" fill="currentColor" />
      </svg>
    )
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d={BENTUK[jenis]} />
    </svg>
  )
}

/** Kursor bernama, seperti saat mendesain bersama di Figma. Warnanya dari --warna-kursor. */
export function KursorNama({ nama, className }: { nama: string; className?: string }) {
  return (
    <span aria-hidden className={cn("kursor-nama z-10 flex items-start text-sm leading-none font-bold tracking-normal normal-case text-[#17141f] sm:text-base", className)}>
      <svg viewBox="0 0 20 20" className="size-6 shrink-0 sm:size-7">
        <path d="M2 2l6 16 2.5-7L18 8.5Z" fill="var(--warna-kursor)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <span className="kursor-label mt-5 -ml-1 rounded-full rounded-tl-none bg-(--warna-kursor) px-3 py-1.5">{nama}</span>
    </span>
  )
}
