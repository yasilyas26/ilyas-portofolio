import { PenTool } from "lucide-react"
import Image from "next/image"
import { IntipFoto } from "@/components/intip-foto"
import { TeksNyala } from "@/components/teks-nyala"

/**
 * Bagian Tentang di portofolio Graphic Designer: satu kalimat besar dengan gambar di sela katanya.
 */
export function TentangGrafis({
  judul,
  panggilan,
  status,
  teks,
  foto,
  karya,
  logo,
}: {
  judul: string
  /** Kata ini memunculkan foto saat disorot. */
  panggilan: string
  status: string
  teks: string
  foto: string
  karya?: string
  logo: string[]
}) {
  const selipan = (k: string) => {
    if (k === "[foto]")
      return (
        <span className="relative mx-[0.06em] inline-block size-[1.05em] overflow-hidden rounded-full bg-(--oranye) align-[-0.2em]">
          <Image src={foto} alt="" fill sizes="120px" className="origin-[46%_6%] scale-125 object-cover object-top" />
        </span>
      )
    if (k === "[bentuk]") return <span className="gumpalan mx-[0.06em] inline-block h-[0.6em] w-[0.85em] align-[-0.02em]" />
    if (k === "[karya]")
      return karya ? (
        <span className="mx-[0.08em] inline-flex items-center align-[-0.14em]">
          <span className="relative z-10 grid size-[0.86em] -rotate-6 place-items-center rounded-[0.2em] border border-white/20 bg-[#232220] text-white shadow-lg">
            <PenTool className="size-[0.4em]" />
          </span>
          <span className="relative -ml-[0.22em] h-[0.86em] w-[1.35em] rotate-3 overflow-hidden rounded-[0.24em]">
            <Image src={karya} alt="" fill sizes="160px" className="object-cover object-[50%_62%]" />
          </span>
        </span>
      ) : null
    if (k === "[logo]")
      return (
        <span className="mx-[0.1em] inline-flex align-[-0.2em]">
          {logo.slice(0, 4).map((src, i) => (
            <span
              key={src}
              className="grid size-[1em] place-items-center overflow-hidden rounded-[0.28em] border border-black/10 bg-white p-[0.12em] shadow-md not-first:-ml-[0.3em]"
              style={{ rotate: `${i % 2 ? 6 : -6}deg` }}
            >
              <Image src={src} alt="" width={64} height={64} className="size-full object-contain" />
            </span>
          ))}
        </span>
      )
    if (k.replace(/\W+$/, "") === panggilan)
      return (
        <>
          <IntipFoto foto={foto}>{panggilan}</IntipFoto>
          {k.slice(panggilan.length)}
        </>
      )
    // _kata_ digarisbawahi titik-titik. Tanda baca setelahnya tidak ikut.
    const garis = /^_(.+)_(\W*)$/.exec(k)
    if (garis)
      return (
        <>
          <span className="border-b-[0.06em] border-dotted border-current">{garis[1]}</span>
          {garis[2]}
        </>
      )
    return k
  }

  return (
    <section id="tentang" className="scroll-mt-16 px-4 py-24 text-center sm:px-8 sm:py-32">
      <div className="mx-auto flex max-w-[80rem] flex-col items-center">
        <div data-blok="" className="flex flex-wrap justify-center gap-2">
          <h2 className="-rotate-3 rounded-full bg-primary px-5 py-2 font-bold text-primary-foreground sm:text-lg">{judul}</h2>
          {status && <p className="rotate-2 rounded-full bg-(--hijau) px-5 py-2 font-bold text-[#17141f] sm:text-lg">{status}</p>}
        </div>
        <div data-blok="" className="mt-8">
          <TeksNyala
            teks={teks}
            rakit={selipan}
            className="text-[clamp(2.25rem,6.6vw,6.25rem)] leading-[1.08] font-bold tracking-[-0.055em] text-balance"
          />
        </div>
      </div>
    </section>
  )
}
