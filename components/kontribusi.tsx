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
    beruntun: "Beruntun terpanjang",
    bulanRamai: "Bulan teramai",
    hariRamai: "Hari teramai",
    lama: (n: number) => `${n} hari`,
    jumlah: (n: number) => `${n} kontribusi`,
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
    beruntun: "Longest streak",
    bulanRamai: "Busiest month",
    hariRamai: "Busiest day",
    lama: (n: number) => `${n} day${n === 1 ? "" : "s"}`,
    jumlah: (n: number) => `${n} contribution${n === 1 ? "" : "s"}`,
  },
}

/** Kotak kontribusi seperti di profil GitHub, satu kalender per tahun, mulai dari minggu pertama yang ada isinya. */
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
  const { tahun, total, hari: setahun } = data.find((d) => d.tahun === pilihan) ?? data[0]

  // Minggu-minggu kosong di awal tahun tidak ditampilkan.
  const pertama = Math.max(0, setahun.findIndex(([, j]) => j > 0))
  const lewati = Math.max(0, pertama - new Date(Date.UTC(tahun, 0, 1 + pertama)).getUTCDay())
  const mulai = Date.UTC(tahun, 0, 1 + lewati)
  const bulanAwal = new Date(mulai).getUTCMonth()
  const hari = setahun.slice(lewati)
  const daftarBulan = bulan.map((nama, b) => ({ nama, b })).slice(bulanAwal)

  // Minggu ada di baris pertama, sama seperti GitHub.
  const awal = new Date(mulai).getUTCDay()
  const minggu = Math.ceil((awal + hari.length) / 7)
  const tanggal = (i: number) => new Date(mulai + i * 86_400_000)
  const kolomBulan = (b: number) =>
    Math.max(0, Math.floor((awal + (Date.UTC(tahun, b, 1) - mulai) / 86_400_000) / 7))
  const jumlahBulan = (b: number) =>
    hari.reduce((n, [, j], i) => n + (tanggal(i).getUTCMonth() === b ? j : 0), 0)

  // Ringkasan di samping kalender.
  let beruntun = 0
  let terpanjang = 0
  for (const [, j] of hari) {
    beruntun = j > 0 ? beruntun + 1 : 0
    terpanjang = Math.max(terpanjang, beruntun)
  }
  const bulanRamai = daftarBulan.reduce((x, y) => (jumlahBulan(y.b) > jumlahBulan(x.b) ? y : x))
  const hariRamai = hari.reduce((x, [, j], i) => (j > hari[x][1] ? i : x), 0)
  const ringkasan = [
    { label: t.beruntun, isi: t.lama(terpanjang) },
    { label: t.bulanRamai, isi: bulanRamai.nama, jumlah: jumlahBulan(bulanRamai.b) },
    {
      label: t.hariRamai,
      isi: `${tanggal(hariRamai).getUTCDate()} ${bulan[tanggal(hariRamai).getUTCMonth()]}`,
      jumlah: hari[hariRamai][1],
    },
  ]

  // Di layar sempit kalendernya digeser, mulai dari kontribusi terakhir.
  useEffect(() => {
    const el = geser.current
    if (!el) return
    const akhir = hari.findLastIndex(([, j]) => j > 0)
    el.scrollLeft = ((awal + akhir) / 7 / minggu) * el.scrollWidth - el.clientWidth * 0.8
    // `hari` dihitung ulang tiap render, jadi cukup ikut tahunnya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tahun])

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

      <div className="mt-4 flex flex-wrap gap-x-12 gap-y-8">
        {/* Lebarnya mengikuti jumlah minggu supaya kotaknya tetap persegi. Sisanya untuk ringkasan. */}
        <div className="min-w-0" style={{ flex: `0 1 ${1.75 + minggu * 1.85}rem` }}>
          <div
            ref={geser}
            tabIndex={0}
            role="group"
            aria-label={t.total(total, tahun)}
            className="overflow-x-auto pb-2"
          >
            <div
              aria-hidden
              onPointerOver={pilihKotak}
              onPointerDown={pilihKotak}
              onPointerLeave={(e) => e.pointerType === "mouse" && setAktif(null)}
              className="grid gap-[3px] text-xs text-muted-foreground"
              style={{
                minWidth: `${1.75 + minggu * 0.7}rem`,
                gridTemplateColumns: `1.75rem repeat(${minggu}, minmax(0, 1fr))`,
                gridTemplateRows: "1.25rem repeat(7, auto)",
              }}
            >
              {daftarBulan.map(({ nama, b }) => (
                <span
                  key={nama}
                  className={cn(
                    "w-0 whitespace-nowrap",
                    // Di HP nama bulan pertama bisa menabrak bulan berikutnya.
                    b === bulanAwal && b < 11 && kolomBulan(b + 1) < 3 && "max-sm:hidden",
                  )}
                  style={{ gridRow: 1, gridColumn: kolomBulan(b) + 2 }}
                >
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
        </div>

        {total > 0 && (
          <dl className="flex-[1_1_16rem] divide-y self-center">
            {ringkasan.map(({ label, isi, jumlah }) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="text-right text-xl font-medium tracking-tight whitespace-nowrap">
                  {isi}{" "}
                  {jumlah !== undefined && (
                    <span className="ml-1 text-sm font-normal tracking-normal text-muted-foreground">
                      {t.jumlah(jumlah)}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Isi kalender untuk pembaca layar. */}
      <ul className="sr-only">
        {daftarBulan.map(({ nama, b }) => (
          <li key={nama}>{`${nama}: ${jumlahBulan(b)}`}</li>
        ))}
      </ul>
    </div>
  )
}
