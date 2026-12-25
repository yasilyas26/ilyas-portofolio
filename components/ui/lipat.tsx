"use client"

import { ChevronDown } from "lucide-react"
import { useId, useState } from "react"

/** Isi panjang yang memudar di bawah, dengan tombol buka-tutup. Gayanya di globals.css (.lipat). */
export function Lipat({
  buka,
  tutup,
  children,
}: {
  buka: string
  tutup: string
  children: React.ReactNode
}) {
  const id = useId()
  const [terbuka, setTerbuka] = useState(false)

  return (
    <div className="lipat" data-terbuka={terbuka || undefined}>
      <div id={id} className="lipat-isi">
        {children}
      </div>
      <div className="lipat-tombol">
        <button
          type="button"
          aria-expanded={terbuka}
          aria-controls={id}
          onClick={() => setTerbuka(!terbuka)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground/10 px-4 py-2 text-sm font-bold transition-colors backdrop-blur-md hover:bg-foreground/20"
        >
          {terbuka ? tutup : buka}
          <ChevronDown
            aria-hidden
            className={`size-4 transition-transform duration-300 ${terbuka ? "rotate-180" : ""}`}
          />
        </button>
      </div>
    </div>
  )
}
