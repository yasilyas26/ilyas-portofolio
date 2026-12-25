import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { TautanMuat } from "@/components/tautan-muat"
import { cn } from "@/lib/utils"

/** Pilihan portofolio berbentuk map, dengan gambar di belakangnya. Bentuk dan warnanya di globals.css (.map-pilih). */
export function MapPortofolio({
  href,
  gambar,
  tab,
  judul,
  keterangan,
  gelap,
  nonaktif,
  className,
  classLayar,
}: {
  href: string
  gambar?: string
  /** Teks kecil di tab kanan atas. Kalau kosong, isinya tombol panah. */
  tab?: string
  judul: string
  keterangan: string
  gelap?: boolean
  /** Abu-abu dan tidak bisa diklik. */
  nonaktif?: boolean
  className?: string
  classLayar?: string
}) {
  const gaya = cn("map-pilih", gelap ? "map-gelap" : "map-terang", nonaktif && "map-nonaktif", className)
  const isi = (
    <>
      <span aria-hidden className="map-belakang">
        {gambar && (
          <Image src={gambar} alt="" fill preload sizes="(min-width: 768px) 384px, 92vw" className="object-cover object-top" />
        )}
      </span>
      <span aria-hidden className="map-depan" />
      {tab ? (
        <span className="map-tab">{tab}</span>
      ) : (
        <span aria-hidden className="map-tab map-panah">
          <ArrowUpRight className="size-4" />
        </span>
      )}
      <span className="absolute inset-x-[8%] bottom-[10%]">
        <span className="map-judul">{judul}</span>
        <span className="mt-1 block text-sm opacity-70">{keterangan}</span>
      </span>
    </>
  )

  if (nonaktif) return <div className={gaya}>{isi}</div>
  return (
    <TautanMuat href={href} className={gaya} classLayar={classLayar}>
      {isi}
    </TautanMuat>
  )
}
