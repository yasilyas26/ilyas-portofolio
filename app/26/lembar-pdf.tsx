import { Fragment } from "react"
import type { IsiSitus } from "@/content/isi"
import type { Locale } from "@/content/site"
import { perTempat } from "@/lib/tempat-karya"

type Karya = IsiSitus["grafis"]["karya"][number]

const TEKS = {
  id: { portofolio: "Portofolio", tentang: "Tentang", tools: "Tools", peran: "Peran", tujuan: "Tujuan", lain: "Karya lainnya", lihat: "Lihat portofolio online" },
  en: { portofolio: "Portfolio", tentang: "About", tools: "Tools", peran: "Role", tujuan: "Goal", lain: "More work", lihat: "See my portfolio online" },
}
const WARNA = ["var(--kuning)", "var(--hijau)", "var(--merah)", "var(--biru)"]
/** Titik tengah gambar di sampul, dalam persen lebar halaman. Tengahnya kosong untuk nama. */
const SAMPUL = [[13, 11], [86, 13], [79, 48], [21, 48], [50, 2]]
/** Jumlah lebar banding tinggi gambar dalam satu halaman kumpulan. Lebih dari ini, gambarnya jadi terlalu kecil. */
const MUAT = 3.4

const rasio = (k: Karya) => k.gambar.width / k.gambar.height
const tanpaAwalan = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")

/** Karya kecil dibagi per halaman, menurut lebarnya. */
function bagiHalaman(karya: Karya[]) {
  const halaman: Karya[][] = []
  for (const k of karya) {
    const akhir = halaman.at(-1)
    if (akhir && akhir.reduce((n, x) => n + rasio(x), rasio(k)) <= MUAT) akhir.push(k)
    else halaman.push([k])
  }
  return halaman
}

function Gambar({ src, className, style }: { src: string; className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- harus sudah termuat semua sebelum dicetak
  return <img src={src} alt="" className={className} style={style} />
}

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[1.15cqw] font-semibold text-muted-foreground">{children}</h3>
}

/**
 * Halaman PDF portofolio Graphic Designer, landscape 16:9. Dipakai untuk pratinjau dan untuk dicetak.
 * Semua ukurannya cqw (persen lebar halaman), jadi hasil cetaknya sama dengan pratinjaunya. Gayanya di globals.css (.lembar).
 */
export function LembarPdf({
  isi,
  besar,
  kumpulan,
  gambar,
  lang,
  gelap,
  situs,
}: {
  isi: IsiSitus
  besar: Karya[]
  kumpulan: Karya[]
  /** Alamat gambar yang siap dicetak, menurut alamat aslinya. */
  gambar: Record<string, string>
  lang: Locale
  gelap: boolean
  situs: string
}) {
  const t = TEKS[lang]
  const { grafis, beranda, pengalaman, kontak } = isi
  const src = (asal: string) => gambar[asal] ?? asal
  const kelas = `lembar grafis ${gelap ? "gelap" : ""}`
  const font = { fontFamily: `var(--font-${isi.tampilan.font})` }
  // Kata khusus untuk web dibuang. Lihat components/tentang-graphic-design.tsx.
  const tentang = grafis.tentang[lang].replace(/\[(foto|karya|logo|bentuk)\]\s*/g, "").replace(/_(\S+?)_/g, "$1")
  // Karya dari tempat yang sama selalu berurutan dan latarnya sama. Urutannya ikut daftar karya, bukan pilihan di panel.
  const tempat = perTempat(grafis.karya, lang).map(({ nama, warna, karya }) => {
    const halaman = bagiHalaman(karya.filter((k) => kumpulan.includes(k)))
    return {
      nama,
      gaya: { ...font, "--background": warna.latar, "--foreground": warna.teks } as React.CSSProperties,
      // Kumpulan yang isinya hanya satu karya memakai halaman biasa, supaya tidak kosong.
      besar: [...karya.filter((k) => besar.includes(k)), ...halaman.filter((h) => h.length === 1).flat()],
      halaman: halaman.filter((h) => h.length > 1),
    }
  })
  const urutan = tempat.flatMap((p) => p.besar)
  const nomor = (n: number) => String(n).padStart(2, "0")
  const tautan = [
    { nama: "Email", teks: kontak.email, href: `mailto:${kontak.email}` },
    ...[
      { nama: "LinkedIn", href: kontak.linkedin },
      { nama: "Instagram", href: kontak.instagram },
    ]
      .filter((s) => s.href)
      .map((s) => ({ ...s, teks: tanpaAwalan(s.href) })),
    { nama: t.lihat, teks: tanpaAwalan(situs), href: situs },
  ]

  return (
    <>
      <section className={kelas} style={font}>
        {[...besar, ...kumpulan].slice(0, SAMPUL.length).map((k, i) => {
          const lebar = 17 * Math.sqrt(rasio(k))
          return (
            <Gambar
              key={k.gambar.src}
              src={src(k.gambar.src)}
              className="absolute -translate-1/2 object-cover"
              style={{ left: `${SAMPUL[i][0]}cqw`, top: `${SAMPUL[i][1]}cqw`, width: `${lebar}cqw`, height: `${lebar / rasio(k)}cqw` }}
            />
          )
        })}
        <div className="relative flex h-full flex-col items-center justify-center text-center">
          <h2
            className="max-w-[62cqw] leading-none font-semibold tracking-tighter text-balance text-(--aksen)"
            style={{ fontSize: `${grafis.nama.length > 16 ? Math.min(7, 210 / grafis.nama.length) : Math.min(10, 110 / grafis.nama.length)}cqw` }}
          >
            {grafis.nama}
          </h2>
          <p className="mt-[1.6cqw] text-[2.2cqw] font-medium tracking-tight">{t.portofolio} Graphic Designer</p>
        </div>
      </section>

      <section className={kelas} style={font}>
        <div className="grid h-full grid-cols-[minmax(0,1fr)_25cqw] gap-[5cqw] p-[5cqw]">
          <div className="flex min-h-0 flex-col justify-between">
            <div>
              <h2 className="text-[4.4cqw] leading-none font-semibold tracking-tighter text-(--aksen)">{t.tentang}</h2>
              <p
                className="mt-[2.2cqw] leading-snug font-medium tracking-tight"
                style={{ fontSize: `${tentang.length > 700 ? 1.25 : tentang.length > 350 ? 1.5 : 1.9}cqw` }}
              >
                {tentang}
              </p>
              <ul className="mt-[2cqw] flex flex-wrap gap-[0.7cqw] text-[1.35cqw] font-semibold text-[#17141f]">
                {grafis.keahlian.map((k, i) => (
                  <li key={k.nama.id} className="px-[1.1cqw] py-[0.6cqw]" style={{ background: WARNA[i % 4] }}>
                    {k.nama[lang]}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t pt-[1.6cqw]">
              <Label>{pengalaman.judul[lang]}</Label>
              <ul className="mt-[0.8cqw] grid grid-cols-2 gap-x-[3cqw] gap-y-[1.1cqw] text-[1.2cqw] leading-snug">
                {pengalaman.daftar.slice(0, 4).map((p) => (
                  <li key={p.tempat}>
                    <span className="block font-semibold">{p.tempat}</span>
                    {p.peran.slice(0, 1).map((r) => (
                      <span key={r.posisi.id} className="block text-muted-foreground">
                        {r.posisi[lang]}
                        {r.waktu[lang] && <span className="block">{r.waktu[lang]}</span>}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex min-h-0 flex-col justify-between">
            <Gambar src={src(beranda.foto.src)} className="h-[33cqw] w-full object-cover object-top" />
            {grafis.tools.length > 0 && (
              <div>
                <Label>{t.tools}</Label>
                <p className="mt-[0.6cqw] text-[1.35cqw] leading-snug font-medium">{grafis.tools.join(", ")}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {tempat.map((p) => (
        <Fragment key={p.nama}>
          {p.besar.map((k) => {
            const lebar = Math.min(50, 45 * rasio(k))
            const rincian = [
              { nama: t.peran, isi: k.peran[lang] },
              { nama: t.tujuan, isi: k.tujuan[lang] },
              { nama: t.tools, isi: k.tools.join(", ") },
            ].filter((r) => r.isi)
            return (
              <section key={k.gambar.src} className={`${kelas} berwarna`} style={p.gaya}>
                <div className="grid h-full grid-cols-[40cqw_60cqw]">
                  <div className="flex min-h-0 flex-col justify-between p-[4.5cqw]">
                    <p className="flex justify-between gap-[2cqw] text-[1.35cqw] font-medium">
                      <span>{k.ket[lang]}</span>
                      <span className="shrink-0 text-muted-foreground">
                        {nomor(urutan.indexOf(k) + 1)} / {nomor(urutan.length)}
                      </span>
                    </p>
                    <div>
                      <h2
                        className="leading-[1.05] font-semibold tracking-tight text-balance"
                        style={{ fontSize: `${k.nama[lang].length > 45 ? 2.7 : 3.5}cqw` }}
                      >
                        {k.nama[lang]}
                      </h2>
                      {rincian.length > 0 && (
                        <dl className="mt-[2cqw] space-y-[1.2cqw] border-t pt-[1.6cqw] text-[1.3cqw] leading-snug">
                          {rincian.map((r) => (
                            <div key={r.nama}>
                              <dt className="text-[1.15cqw] font-semibold text-muted-foreground">{r.nama}</dt>
                              <dd className="mt-[0.2cqw]">{r.isi}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  </div>
                  <div className="grid place-items-center bg-muted">
                    <Gambar src={src(k.gambar.src)} style={{ width: `${lebar}cqw`, height: `${lebar / rasio(k)}cqw` }} />
                  </div>
                </div>
              </section>
            )
          })}

          {p.halaman.map((baris) => {
            const jumlah = baris.reduce((n, k) => n + rasio(k), 0)
            const jarak = 1.6
            const tinggi = Math.min(33, (90 - jarak * (baris.length - 1)) / jumlah)
            return (
              <section key={baris[0].gambar.src} className={`${kelas} berwarna`} style={p.gaya}>
                <div className="flex h-full flex-col justify-between p-[5cqw]">
                  <h2 className="text-[3.5cqw] leading-none font-semibold tracking-tight">{p.nama || t.lain}</h2>
                  <ul className="flex" style={{ gap: `${jarak}cqw` }}>
                    {baris.map((k) => (
                      <li key={k.gambar.src} style={{ width: `${tinggi * rasio(k)}cqw` }}>
                        <Gambar src={src(k.gambar.src)} className="w-full object-cover" style={{ height: `${tinggi}cqw` }} />
                        <p className="mt-[0.8cqw] line-clamp-2 min-h-[3cqw] text-[1.1cqw] leading-snug font-medium">{k.nama[lang]}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )
          })}
        </Fragment>
      ))}

      <section className={kelas} style={font}>
        <div className="flex h-full flex-col justify-between p-[5cqw]">
          <h2 className="max-w-[75cqw] text-[7cqw] leading-none font-semibold tracking-tighter text-balance text-(--aksen)">
            {kontak.judul[lang]}
          </h2>
          <ul className="grid grid-cols-2 gap-x-[5cqw] gap-y-[2.2cqw]">
            {tautan.map((s) => (
              <li key={s.nama} className="border-t pt-[1.2cqw]">
                <Label>{s.nama}</Label>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="mt-[0.3cqw] block text-[1.7cqw] font-medium break-words">
                  {s.teks}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
