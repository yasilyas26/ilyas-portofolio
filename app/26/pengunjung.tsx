import type { Kunjungan } from "@/lib/kunjungan"
import { cn } from "@/lib/utils"
import { isiKartu, kartu } from "./gaya"

const angka = new Intl.NumberFormat("id-ID")
// Tanggalnya sudah menurut WIB, jadi dibaca sebagai UTC supaya tidak bergeser.
const hariPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" })
const tulis = (tanggal: string) => hariPendek.format(new Date(`${tanggal}T00:00:00Z`))
const MAKS_NEGARA = 6

export function Pengunjung({ data }: { data: Kunjungan }) {
  if (!data.siap)
    return (
      <section className={cn(kartu, "p-4 sm:p-5")}>
        <h3 className="text-lg font-semibold">Pengunjung</h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">
          {data.alasan === "gagal"
            ? "Data pengunjung gagal diambil. Coba muat ulang halaman."
            : "Belum aktif. Buka proyek ini di Vercel, masuk ke tab Storage, tambahkan Upstash Redis, lalu deploy ulang."}
        </p>
      </section>
    )

  const { total, hari, negara } = data
  const puncak = Math.max(1, ...hari.map((h) => h.jumlah))
  const seminggu = hari.slice(-7).reduce((n, h) => n + h.jumlah, 0)
  const lain = negara.slice(MAKS_NEGARA).reduce((n, x) => n + x.jumlah, 0)
  const daftar = [
    ...negara.slice(0, MAKS_NEGARA),
    ...(lain ? [{ kode: "+", nama: "Negara lain", jumlah: lain }] : []),
  ]

  return (
    <section className={cn(kartu, "grid grid-cols-1 gap-x-10 gap-y-6 p-4 sm:p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]")}>
      <div className="flex min-w-0 flex-col">
        <h3 className="text-lg font-semibold">Pengunjung</h3>
        <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-3">
          {[
            ["Total kunjungan", total],
            ["Hari ini", hari[hari.length - 1].jumlah],
            ["7 hari terakhir", seminggu],
          ].map(([nama, n]) => (
            <div key={nama} className="flex flex-col-reverse">
              <dt className="text-sm text-muted-foreground">{nama}</dt>
              <dd className="text-3xl font-semibold tracking-tight">{angka.format(Number(n))}</dd>
            </div>
          ))}
        </dl>
        <ol aria-label="Kunjungan per hari, 14 hari terakhir" className="mt-8 flex h-32 border-b md:h-auto md:min-h-32 md:flex-1">
          {hari.map(({ tanggal, jumlah }, i) => (
            // Area sorotnya setinggi grafik, supaya batang yang pendek tetap mudah disentuh.
            <li key={tanggal} tabIndex={0} className="group relative flex flex-1 items-end justify-center px-px">
              <span className="sr-only">{`${tulis(tanggal)}: ${angka.format(jumlah)} kunjungan`}</span>
              <span
                aria-hidden
                style={{ height: `${(jumlah / puncak) * 100}%` }}
                className={cn(
                  "w-full max-w-6 rounded-t bg-primary transition-opacity group-hover:opacity-75 group-focus:opacity-75",
                  jumlah > 0 && "min-h-1",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg bg-foreground px-2.5 py-1.5 text-xs whitespace-nowrap text-background opacity-0 group-hover:opacity-100 group-focus:opacity-100",
                  i < 3 ? "left-0" : i > 10 ? "right-0" : "left-1/2 -translate-x-1/2",
                )}
              >
                <b>{angka.format(jumlah)}</b> · {tulis(tanggal)}
              </span>
            </li>
          ))}
        </ol>
        <div aria-hidden className="mt-1.5 flex justify-between text-xs text-muted-foreground">
          <span>{tulis(hari[0].tanggal)}</span>
          <span>Hari ini</span>
        </div>
      </div>

      <div className="min-w-0">
        <h4 className="font-semibold">Asal negara</h4>
        {daftar.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Belum ada kunjungan yang tercatat.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {daftar.map((n) => (
              <li key={n.kode} className="text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{n.nama}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {angka.format(n.jumlah)} ({Math.round((n.jumlah / total) * 100)}%)
                  </span>
                </div>
                <span aria-hidden className={cn(isiKartu, "mt-1.5 block h-2 overflow-hidden rounded-full")}>
                  <span style={{ width: `${(n.jumlah / total) * 100}%` }} className="block h-full rounded-full bg-primary" />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
