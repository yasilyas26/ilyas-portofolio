import type { BagianLogo } from "@/lib/logo"

/** Logo berwarna dari logoBerwarna di lib/logo.ts. */
export function IkonLogo({ bagian, className }: { bagian: BagianLogo[]; className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      {bagian.map(({ d, warna }) => (
        <path key={warna} d={d} fill={warna} />
      ))}
    </svg>
  )
}
