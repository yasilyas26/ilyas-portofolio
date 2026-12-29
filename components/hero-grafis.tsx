import { ArrowDown } from "lucide-react"
import Image from "next/image"
import { LogoTempat } from "@/components/logo-tempat"
import { HurufElastis } from "@/components/huruf-elastis"
import { KursorNama, Stiker } from "@/components/stiker"
import { TautanBagian } from "@/components/ui/tautan-bagian"
import type { Locale } from "@/content/site"
import type { BagianGrafis } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Ringkasan = { judul: string; status: string; teks: string; keahlian: string[]; lanjut: string }

/** Huruf "o" terakhir jadi kapsul panjang yang mengisi sisa baris, dengan foto yang muncul dari dalamnya. Tanpa "o", kapsulnya jadi hiasan tanpa garis tepi supaya tidak terbaca sebagai huruf.
    Saat disorot muncul panel Tentang, dan klik membuka bagiannya. Papan ketik memakai menu Tentang di navbar. */
function BarisAtas({ teks, foto, tentang, lang }: { teks: string; foto: string; tentang: Ringkasan; lang: Locale }) {
  const o = teks.toLowerCase().lastIndexOf("o")
  const [kiri, kanan] = o < 0 ? [teks, ""] : [teks.slice(0, o), teks.slice(o + 1)]
  return (
    <span className="judul-atas" style={{ "--n": teks.length } as React.CSSProperties}>
      {kiri}
      <TautanBagian bagian="tentang" lang={lang} tabIndex={-1} className={cn("kapsul", o < 0 && "kapsul-polos")}>
        <span className="kapsul-foto">
          <Image src={foto} alt="" fill preload sizes="(min-width: 1024px) 24rem, 50vw" className="object-cover object-top" />
        </span>
        <span className="panel-tentang">
          <span className="panel-tentang-isi">
            <span className="flex flex-wrap items-center gap-2 text-sm font-bold">
              <span className="rounded-full bg-primary px-4 py-1.5 text-primary-foreground">{tentang.judul}</span>
              {tentang.status && <span className="rounded-full bg-(--hijau) px-4 py-1.5 text-[#17141f]">{tentang.status}</span>}
            </span>
            <span className="mt-5 block text-2xl leading-tight font-bold tracking-tight">{tentang.teks}</span>
            <span className="mt-5 flex flex-wrap gap-1.5 text-sm font-semibold">
              {tentang.keahlian.map((k) => (
                <span key={k} className="rounded-full border px-3 py-1.5">
                  {k}
                </span>
              ))}
            </span>
            <span className="mt-6 flex items-center justify-between border-t pt-4 font-bold">
              {tentang.lanjut}
              <ArrowDown className="size-5" />
            </span>
          </span>
        </span>
      </TautanBagian>
      {kanan}
    </span>
  )
}

/** Layar pertama Graphic Designer: judul selebar layar, kata terakhirnya timbul di dalam kotak seleksi. Gayanya di globals.css (.judul-atas, .judul-timbul). */
export function HeroGrafis({
  lang,
  judul,
  nama,
  panggilan,
  foto,
  tentang,
  ajakan,
  tempat,
}: {
  lang: Locale
  judul: string
  nama: string
  panggilan: string
  foto: string
  tentang: Ringkasan
  ajakan: { bagian: BagianGrafis; teks: string }
  tempat: { judul: string; daftar: { nama: string; logo: string; jenis: Record<Locale, string> }[] }
}) {
  const kata = judul.trim().split(/\s+/)
  const akhir = kata.pop() ?? ""
  const awal = kata.join(" ")

  return (
    // Selayar penuh hanya di layar mendatar. Di tablet tegak tingginya ikut isi, supaya atas dan bawahnya tidak kosong.
    <section
      id="beranda"
      className="@container flex scroll-mt-16 flex-col items-center justify-center gap-8 overflow-x-clip px-4 pt-12 pb-20 text-center sm:px-8 md:gap-6 md:pt-4 md:pb-12 md:landscape:min-h-[calc(100svh-4rem)] md:landscape:pb-8"
    >
      <h1 aria-label={judul} className="flex w-full flex-col items-center">
        {awal && (
          <span aria-hidden className="relative z-20 w-full">
            <BarisAtas teks={awal} foto={foto} tentang={tentang} lang={lang} />
          </span>
        )}
        <span aria-hidden className="seleksi judul-timbul" style={{ "--n": akhir.length } as React.CSSProperties}>
          <HurufElastis teks={akhir} />
          <i />
          <i />
          <i />
          <i />
          {/* Digantikan kursor-pemandu.tsx begitu halamannya siap, mulai dari tempat yang sama. */}
          <span data-kursor-awal className="absolute top-[88%] left-[92%] max-sm:left-[78%]">
            <KursorNama nama={panggilan} />
          </span>
          <Stiker jenis="kilau" className="absolute -top-[4%] -left-[7%] w-[0.26em] -rotate-12 text-(--kuning) max-sm:hidden" />
        </span>
      </h1>
      <div className="mt-6 flex flex-col items-center gap-6 md:mt-2 md:gap-5">
        <p className="max-w-lg text-lg leading-snug font-medium text-balance sm:text-xl">
          <span className="block font-bold">{nama}</span>
        </p>
        <TautanBagian bagian={ajakan.bagian} lang={lang} className="flex min-h-12 items-center rounded-full bg-primary px-10 font-bold text-primary-foreground transition-transform hover:-rotate-2 motion-reduce:transition-none">
          {ajakan.teks}
        </TautanBagian>
      </div>
      {tempat.daftar.length > 0 && (
        <div className="mt-4 md:mt-0">
          <h2 className="text-sm font-medium text-muted-foreground">{tempat.judul}</h2>
          <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:gap-x-9">
            {tempat.daftar.map((p) => (
              <li key={p.nama} className="flex items-center gap-2.5 font-bold tracking-tight">
                {p.logo && <LogoTempat src={p.logo} />}
                <span className="text-left leading-tight">
                  {p.nama}
                  {p.jenis[lang] && <span className="block text-sm font-medium tracking-normal text-muted-foreground">{p.jenis[lang]}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
