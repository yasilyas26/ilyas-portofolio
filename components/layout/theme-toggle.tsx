"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useId, useRef, useSyncExternalStore } from "react"
import { dictionaries, type Locale } from "@/content/site"
import { useTutupLuar } from "@/lib/tutup-luar"
import { cn } from "@/lib/utils"

const PILIHAN = [
  { id: "light", Ikon: Sun },
  { id: "dark", Ikon: Moon },
  { id: "system", Ikon: Monitor },
] as const

const tanpaLangganan = () => () => {}

/** Pilihan yang tersimpan hanya diketahui browser, jadi baru ditandai setelah hidrasi. */
function usePilihanTema() {
  const { theme, setTheme } = useTheme()
  const diBrowser = useSyncExternalStore(tanpaLangganan, () => true, () => false)
  return { terpilih: diBrowser ? theme : undefined, setTheme }
}

/** Matahari, bulan, atau monitor saat mengikuti perangkat. Satu gambar yang berubah bentuk, digerakkan kelas .dark dan data-tema (.ikon-tema di globals.css). */
export function IkonTema() {
  const id = useId()
  const { terpilih = "system" } = usePilihanTema()
  return (
    <svg aria-hidden data-tema={terpilih} viewBox="0 0 24 24" className="ikon-tema size-[1.125rem] shrink-0">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <circle className="ikon-tema-gigit" cx="17" cy="7.5" r="7.5" fill="#000" />
        <rect className="ikon-tema-layar" x="4" y="5" width="16" height="10" rx="0.75" fill="#000" />
      </mask>
      <g mask={`url(#${id})`}>
        <rect className="ikon-tema-inti" fill="currentColor" />
      </g>
      <path
        className="ikon-tema-sinar"
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path className="ikon-tema-kaki" d="M12 17v4M8 21h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Tombol tema dengan menu: terang, gelap, atau ikuti perangkat. */
export function ThemeToggle({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const menu = useRef<HTMLDetailsElement>(null)
  const { terpilih, setTheme } = usePilihanTema()
  useTutupLuar(menu)

  return (
    <details ref={menu} className="relative">
      <summary
        aria-label={t.gantiTema}
        className="grid size-9 md:pointer-coarse:size-11 place-items-center cursor-pointer list-none rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent [&::-webkit-details-marker]:hidden"
      >
        <IkonTema />
      </summary>
      <ul className="absolute top-full right-0 mt-3 w-48 overflow-hidden rounded-xl border bg-background p-1 text-foreground shadow-lg">
        {PILIHAN.map(({ id, Ikon }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={terpilih === id}
              onClick={() => {
                setTheme(id)
                menu.current?.removeAttribute("open")
                menu.current?.querySelector("summary")?.focus()
              }}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted pointer-coarse:py-3",
                terpilih === id && "bg-muted font-medium",
              )}
            >
              <Ikon aria-hidden className="size-4 shrink-0" />
              {t.pilihanTema[id]}
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Pilihan yang sama sebagai tiga ikon sejajar, untuk laci menu di HP. */
export function TemaSejajar({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { terpilih, setTheme } = usePilihanTema()

  return (
    <div role="group" aria-label={t.gantiTema} className="flex">
      {PILIHAN.map(({ id, Ikon }) => (
        <button
          key={id}
          type="button"
          aria-label={t.pilihanTema[id]}
          title={t.pilihanTema[id]}
          aria-pressed={terpilih === id}
          onClick={() => setTheme(id)}
          className="grid size-11 cursor-pointer place-items-center rounded-full opacity-60 transition aria-pressed:bg-current/12 aria-pressed:opacity-100"
        >
          <Ikon aria-hidden className="size-[1.125rem]" />
        </button>
      ))}
    </div>
  )
}
