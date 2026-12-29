"use client"

import { useTheme } from "next-themes"
import { useId } from "react"

/** Matahari di tema gelap, bulan di tema terang. Satu gambar yang berubah bentuk, digerakkan kelas .dark (.ikon-tema di globals.css). */
function IkonTema() {
  const id = useId()
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="ikon-tema size-[1.125rem]">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <circle className="ikon-tema-gigit" cx="17" cy="7.5" r="7.5" fill="#000" />
      </mask>
      <g mask={`url(#${id})`}>
        <circle className="ikon-tema-inti" cx="12" cy="12" r="9.5" fill="currentColor" />
      </g>
      <path
        className="ikon-tema-sinar"
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={label}
      className="grid size-9 md:pointer-coarse:size-11 place-items-center cursor-pointer rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent"
    >
      <IkonTema />
    </button>
  )
}
