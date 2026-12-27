import Image from "next/image"
import type { Logo } from "@/lib/logo"

/** Logo teknologi dari lib/logo-khusus.ts: gambar yang diupload, atau SVG berwarna. */
export function IkonLogo({ logo, className }: { logo: Logo; className: string }) {
  if (typeof logo === "string")
    return <Image src={logo} alt="" width={64} height={64} className={`${className} object-contain`} />
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      {logo.map(({ d, warna }) => (
        <path key={warna} d={d} fill={warna} />
      ))}
    </svg>
  )
}
