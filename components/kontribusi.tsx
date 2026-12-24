"use client"

import { useEffect, useRef, useState } from "react"
import type { Locale } from "@/content/site"
import type { KontribusiTahun } from "@/lib/github"
import { cn } from "@/lib/utils"

const kata = {
  id: {
    total: (n: number, tahun: number) => `${n} kontribusi di ${tahun}`,
    hari: (n: number, tgl: number, bulan: string) =>
      `${n ? `${n} kontribusi` : "Tidak ada kontribusi"}, ${tgl} ${bulan}`,
    hariKe: ["", "Sen", "", "Rab", "", "Jum", ""],
    petunjuk: "Pilih kotak untuk melihat jumlahnya",
    sedikit: "Sedikit",
    banyak: "Banyak",
    tahun: "Pilih tahun",
  },
  en: {
    total: (n: number, tahun: number) => `${n} contribution${n === 1 ? "" : "s"} in ${tahun}`,
    hari: (n: number, tgl: number, bulan: string) =>
      `${n || "No"} contribution${n === 1 ? "" : "s"}, ${tgl} ${bulan}`,
    hariKe: ["", "Mon", "", "Wed", "", "Fri", ""],
    petunjuk: "Pick a square to see its count",
    sedikit: "Less",
    banyak: "More",
    tahun: "Choose a year",
  },
}

/** Kotak kontribusi seperti di profil GitHub, satu kalender per tahun. */
export function Kontribusi({
  data,
  lang,
  bulan,
}: {
  data: KontribusiTahun[]
  lang: Locale
  /** Nama singkat 12 bulan, dari server supaya sama dengan di browser. */
  bulan: string[]
}) {
  const t = kata[lang]
  const [pilihan, setPilihan] = useState(data[0].tahun)
  const [aktif, setAktif] = useState<number | null>(null)
  const geser = useRef<HTMLDivElement>(null)
  const { tahun, total, hari } = data.find((d) => d.tahun === pilihan) ?? data[0]

  // Minggu ada di baris pertama, sama seperti GitHub.
  const awal = new Date(Date.UTC(tahun, 0, 1)).getUTCDay()
  const minggu = Math.ceil((awal + hari.length) / 7)
  const tanggal = (i: number) => new Date(Date.UTC(tahun, 0, 1 + i))
  const kolomBulan = bulan.map((_, b) => {
    const ke = (Date.UTC(tahun, b, 1) - Date.UTC(tahun, 0, 1)) / 86_400_000
    return Math.floor((awal + ke) / 7)
  })
  const perBulan = bulan.map((_, b) =>
    hari.reduce((n, [, j], i) => n + (tanggal(i).getUTCMonth() === b ? j : 0), 0),
  )

  // Di layar sempit kalendernya digeser, mulai dari kontribusi terakhir.
  useEffect(() => {
    const el = geser.current
    if (!el) return
    const akhir = hari.findLastIndex(([, j]) => j > 0)
    el.scrollLeft = ((awal + akhir) / 7 / minggu) * el.scrollWidth - el.clientWidth * 0.8
  }, [awal, hari, minggu])

  const pilihKotak = (e: React.PointerEvent) => {
    const i = (e.target as HTMLElement).dataset.hari
    setAktif(i === undefined ? null : Number(i))
  }

  return (
    <div className="rounded-2xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium">{t.total(total, tahun)}</p>
        {data.length > 1 && (
          <div role="group" aria-label={t.tahun} className="flex flex-wrap gap-2">
            {data.map((d) => (
              <button
                key={d.tahun}
                type="button"
                aria-pressed={d.tahun === tahun}
                onClick={() => {
                  setPilihan(d.tahun)
                  setAktif(null)
                }}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors",
                  d.tahun === tahun ? "bg-foreground text-background" : "hover:bg-muted",
                )}
              >
                {d.tahun}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        ref={geser}
        tabIndex={0}
        role="group"
        aria-label={t.total(total, tahun)}
        className="mt-4 overflow-x-auto pb-2"
      >
        <div
          aria-hidden
          onPointerOver={pilihKotak}
          onPointerDown={pilihKotak}
          onPointerLeave={(e) => e.pointerType === "mouse" && setAktif(null)}
          className="grid min-w-[42rem] gap-[3px] text-xs text-muted-foreground lg:min-w-[34rem]"
          style={{
            gridTemplateColumns: `1.75rem repeat(${minggu}, minmax(0, 1fr))`,
            gridTemplateRows: "1.25rem repeat(7, auto)",
          }}
        >
          {bulan.map((nama, b) => (
            <span key={nama} className="w-0 whitespace-nowrap" style={{ gridRow: 1, gridColumn: kolomBulan[b] + 2 }}>
              {nama}
            </span>
          ))}
          {t.hariKe.map(
            (nama, h) =>
              nama && (
                <span key={nama} className="h-0 self-center leading-[0]" style={{ gridRow: h + 2, gridColumn: 1 }}>
                  {nama}
                </span>
              ),
          )}
          {hari.map(([level], i) => (
            <span
              key={i}
              data-hari={i}
              data-level={level}
              className={cn("kotak-kontribusi", i === aktif && "outline-2 outline-foreground")}
              style={{ gridRow: ((awal + i) % 7) + 2, gridColumn: Math.floor((awal + i) / 7) + 2 }}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <p aria-hidden>
          {aktif === null
            ? t.petunjuk
            : t.hari(hari[aktif][1], tanggal(aktif).getUTCDate(), bulan[tanggal(aktif).getUTCMonth()])}
        </p>
        <p aria-hidden className="flex items-center gap-[3px]">
          <span className="mr-1">{t.sedikit}</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} data-level={l} className="kotak-kontribusi w-2.5" />
          ))}
          <span className="ml-1">{t.banyak}</span>
        </p>
      </div>

      {/* Isi kalender untuk pembaca layar. */}
      <ul className="sr-only">
        {bulan.map((nama, b) => (
          <li key={nama}>{`${nama}: ${perBulan[b]}`}</li>
        ))}
      </ul>
    </div>
  )
}
