import { ArrowUpRight } from "lucide-react"
import { GambarKartu } from "@/components/gambar-kartu"
import { MapMiring } from "@/components/map-miring"
import { TautanMuat } from "@/components/tautan-muat"
import { cn } from "@/lib/utils"

/** Potongan bagian situs yang terselip di map. */
type Berkas = { nama: string; gambar: string; href: string }

/**
 * Pilihan portofolio berbentuk map kaca. Saat disorot, tutupnya merebah dan berkasnya mengipas keluar:
 * tutupnya membuka portofolio, berkasnya langsung ke bagian itu. Bentuk dan geraknya di globals.css (.map-pilih).
 */
export function MapPortofolio({
  href,
  gambar,
  berkas,
  tab,
  judul,
  keterangan,
  gelap,
  nonaktif,
  className,
}: {
  href: string
  /** Berkas paling depan, di tengah. */
  gambar?: string
  /** Paling banyak dua, di kiri dan kanan. */
  berkas: Berkas[]
  /** Teks kecil di tab kanan atas. Kalau kosong, isinya tombol panah. */
  tab?: string
  judul: string
  keterangan: string
  gelap?: boolean
  /** Abu-abu dan tidak bisa diklik. */
  nonaktif?: boolean
  className?: string
}) {
  const badan = (
    <>
      <span aria-hidden className="map-belakang" />
      <span className="map-depan">
        <span aria-hidden className="map-kaca" />
        <span aria-hidden className="map-tepi" />
        {tab ? (
          <span className="map-tab">{tab}</span>
        ) : (
          <span aria-hidden className="map-tab map-panah">
            <ArrowUpRight className="size-4" />
          </span>
        )}
        <span className="map-tulisan">
          <span className="map-judul">{judul}</span>
          <span className="mt-1 block text-sm opacity-80">{keterangan}</span>
        </span>
      </span>
    </>
  )
  const foto = (src: string) => (
    <GambarKartu src={src} preload sizes="(min-width: 768px) 300px, 55vw" className="object-top" />
  )

  return (
    <MapMiring className={cn(gelap ? "map-gelap" : "map-terang", nonaktif && "map-nonaktif", className)}>
      {nonaktif ? (
        badan
      ) : (
        <TautanMuat href={href} className="map-tautan">
          {badan}
        </TautanMuat>
      )}
      {berkas.slice(0, 2).map((b, i) => {
        const gaya = cn("map-berkas", i ? "map-kanan" : "map-kiri")
        return nonaktif ? (
          <span key={b.gambar} aria-hidden className={gaya}>
            {foto(b.gambar)}
          </span>
        ) : (
          <TautanMuat key={b.gambar} ringan href={b.href} className={gaya}>
            {foto(b.gambar)}
            <span className="map-nama">{b.nama}</span>
          </TautanMuat>
        )
      })}
      {gambar && (
        <span aria-hidden className="map-berkas map-tengah">
          {foto(gambar)}
        </span>
      )}
    </MapMiring>
  )
}
