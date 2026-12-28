import { ArrowRight } from "lucide-react"
import Image from "next/image"
import type { IsiSitus } from "@/content/isi"
import type { Changelog as DataChangelog } from "@/lib/changelog"
import { cn } from "@/lib/utils"
import { Changelog } from "./changelog"
import { EditorBagian } from "./editor-bagian"
import { isiKartu, kartu, WARNA } from "./gaya"

/** /26: pilih portofolio yang mau diatur, dan atur layar pilih portofolio di situs. */
export function Pilih({
  isi,
  changelog,
  onBuka,
}: {
  isi: IsiSitus
  changelog: DataChangelog
  onBuka: (tab: "dasbor" | "dasborGrafis") => void
}) {
  const p = isi.portofolio
  const daftar = [
    {
      tab: "dasbor",
      nama: "UI/UX & Web Dev",
      isi: "Beranda, pengalaman, proyek, dan kontak.",
      gambar: p.uiuxGambar,
      aktif: p.uiuxAktif,
    },
    {
      tab: "dasborGrafis",
      nama: "Graphic Designer",
      isi: isi.grafis.karya.length ? `${isi.grafis.karya.length} karya, tentang, dan tools.` : "Halamannya sudah ada. Karyanya belum diisi.",
      gambar: p.grafisGambar,
      aktif: p.grafisAktif,
    },
  ] as const

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0 space-y-4">
        <header className="px-1 py-4">
          <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">
            Halo, {isi.beranda.panggilan}. Mau atur yang mana?
          </h2>
          <p className="mt-1 text-muted-foreground">Tiap portofolio punya dashboard sendiri.</p>
        </header>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {daftar.map(({ tab, nama, isi: ket, gambar, aktif }) => (
            <li key={tab}>
              <button
                type="button"
                onClick={() => onBuka(tab)}
                className={cn(kartu, "group flex h-full w-full cursor-pointer flex-col p-3 text-left")}
              >
                <Image
                  src={gambar}
                  alt=""
                  width={960}
                  height={623}
                  sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
                  className={cn(
                    isiKartu,
                    "aspect-[16/10] w-full rounded-2xl object-cover object-top",
                    !aktif && "opacity-60 grayscale",
                  )}
                />
                <span className="flex w-full flex-1 items-center gap-3 p-3">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-xl font-semibold tracking-tight">
                      {nama}
                      <span
                        style={{ background: aktif ? WARNA.hijau : WARNA.merah }}
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold tracking-normal text-[#141413]"
                      >
                        {aktif ? "On" : "Off"}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">{ket}</span>
                  </span>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
                    <ArrowRight aria-hidden className="size-5" />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {(["tampilan", "portofolio"] as const).map((b) => (
          <div key={b} className={cn(kartu, "p-4 sm:p-6")}>
            <EditorBagian bagian={b} nilai={isi[b]} />
          </div>
        ))}
      </div>
      {/* Layar lebar: menempel di kanan, tepat di bawah header. */}
      <aside className="min-w-0 rounded-3xl lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
        <Changelog data={changelog} />
      </aside>
    </div>
  )
}
