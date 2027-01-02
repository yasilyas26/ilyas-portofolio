import { useState } from "react"
import type { Catatan, Changelog as Data } from "@/lib/changelog"
import { cn } from "@/lib/utils"
import { ZONA_WAKTU } from "@/lib/waktu"
import { isiKartu, kartu, tombolGaris, WARNA } from "./gaya"

const ASAL = {
  github: { nama: "GitHub", warna: WARNA.ungu },
  panel: { nama: "Panel", warna: WARNA.hijau },
  login: { nama: "Login", warna: WARNA.jingga },
} as const
const SARINGAN: { id: Catatan["asal"] | "semua"; nama: string }[] = [
  { id: "semua", nama: "Semua" },
  { id: "github", nama: "GitHub" },
  { id: "panel", nama: "Panel" },
  { id: "login", nama: "Login" },
]
const AWAL = 6

const waktuPanjang = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: ZONA_WAKTU,
})

/** Commit GitHub, perubahan lewat /26, dan login, dalam satu daftar. */
export function Changelog({ data }: { data: Data }) {
  const [saring, setSaring] = useState<(typeof SARINGAN)[number]["id"]>("semua")
  const [semua, setSemua] = useState(false)
  const daftar = data.daftar.filter((c) => saring === "semua" || c.asal === saring)

  return (
    <section className={cn(kartu, "@container p-4 sm:p-5")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
            Changelog
            {data.versi && (
              <span className="rounded-full bg-primary px-3 py-0.5 text-sm text-primary-foreground">Versi {data.versi}</span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">Update dari GitHub, perubahan dari panel ini, dan siapa saja yang login. Versinya naik otomatis saat ada fitur baru atau perbaikan.</p>
        </div>
        <div role="group" aria-label="Saring changelog" className={cn(isiKartu, "flex rounded-full p-1")}>
          {SARINGAN.map(({ id, nama }) => (
            <button
              key={id}
              type="button"
              aria-pressed={saring === id}
              onClick={() => setSaring(id)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full px-3 text-sm font-medium transition-colors",
                saring === id ? "bg-foreground text-background" : "hover:text-primary",
              )}
            >
              {nama}
            </button>
          ))}
        </div>
      </div>

      {data.githubGagal && (saring === "semua" || saring === "github") && (
        <p className="mt-4 text-sm text-muted-foreground">Update GitHub belum bisa diambil. Coba lagi beberapa menit lagi.</p>
      )}
      {daftar.length === 0 && !(data.githubGagal && saring === "github") && (
        <p className="mt-4 text-sm text-muted-foreground">
          Belum ada catatan. Setiap perubahan yang disimpan akan muncul di sini.
        </p>
      )}
      <ol className="mt-4 space-y-2">
        {(semua ? daftar : daftar.slice(0, AWAL)).map((c, i) => (
          <li key={c.href ?? `${c.waktu}-${i}`} className={cn(isiKartu, "flex items-start gap-3 rounded-2xl p-4")}>
            <div className="min-w-0 flex-1 wrap-break-word">
              {c.href ? (
                <a href={c.href} target="_blank" rel="noreferrer" className="font-semibold underline-offset-4 hover:underline">
                  {c.judul}
                </a>
              ) : (
                <p className="font-semibold">{c.judul}</p>
              )}
              <time dateTime={c.waktu} className="block text-sm text-muted-foreground">
                {waktuPanjang.format(new Date(c.waktu))} WIB
              </time>
              {c.rincian.length > 0 &&
                (c.asal === "panel" ? (
                  <p className="mt-2 text-sm">Yang diubah: {c.rincian.join(", ")}</p>
                ) : (
                  <ul className={cn("mt-2 space-y-1 text-sm", c.asal === "github" && "list-disc pl-5")}>
                    {c.rincian.map((r, n) => (
                      <li key={n}>{r}</li>
                    ))}
                  </ul>
                ))}
            </div>
            <span className="flex shrink-0 flex-wrap items-center justify-end gap-2 text-xs font-bold @max-lg:flex-col @max-lg:items-end">
              {c.versi && <span className="rounded-full border px-3 py-1 tabular-nums">{c.versi}</span>}
              <span style={{ background: ASAL[c.asal].warna }} className="rounded-full px-3 py-1 text-[#141413]">
                {ASAL[c.asal].nama}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {daftar.length > AWAL && (
        <button type="button" aria-expanded={semua} onClick={() => setSemua(!semua)} className={cn(tombolGaris, "mt-3 w-full")}>
          {semua ? "Tampilkan lebih sedikit" : `Tampilkan semua (${daftar.length})`}
        </button>
      )}
    </section>
  )
}
