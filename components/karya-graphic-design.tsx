import { DindingKarya } from "@/components/dinding-karya"
import { Seleksi } from "@/components/hiasan-graphic-design"
import type { IsiSitus } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"

type Karya = IsiSitus["grafis"]["karya"][number]

/** Karya sebanyak ini atau kurang cukup satu baris. */
const SATU_BARIS = 5

/** Yang melebar disebar di antara yang tegak, supaya tidak menumpuk di satu sisi. */
function campur(tegak: Karya[], lebar: Karya[]) {
  const hasil = [...tegak]
  lebar.forEach((k, i) => hasil.splice(Math.round(((i + 0.5) * tegak.length) / lebar.length) + i, 0, k))
  return hasil
}

/** Dibagi ke dua baris bergantian, yang tegak dan yang melebar masing-masing dihitung sendiri supaya panjangnya seimbang. */
function bagi(karya: Karya[]) {
  const melebar = (k: Karya) => k.gambar.width > k.gambar.height
  const tegak = karya.filter((k) => !melebar(k))
  const lebar = karya.filter(melebar)
  if (karya.length <= SATU_BARIS) return [campur(tegak, lebar)]
  return [0, 1].map((b) => campur(tegak.filter((_, i) => i % 2 === b), lebar.filter((_, i) => i % 2 !== b)))
}

/** Bagian Karya Terpilih: judul, lalu semua karyanya di dua baris selebar layar. */
export function KaryaGrafis({ karya, judul, lang }: { karya: Karya[]; judul: string; lang: Locale }) {
  const t = dictionaries[lang]

  return (
    <section id="karya" className="scroll-mt-16 overflow-x-clip pt-12 pb-24 sm:pt-16 sm:pb-32">
      <div data-blok="" className="mx-auto w-fit px-4">
        <Seleksi className="w-fit -rotate-2 px-5 text-center max-sm:w-min pt-1 pb-3 text-[clamp(3.5rem,11vw,9rem)] leading-none font-black tracking-[-0.06em] uppercase">
          {judul}
        </Seleksi>
      </div>
      <DindingKarya
        baris={bagi(karya).map((b) =>
          b.map((k) => ({ ...k.gambar, video: k.video, nama: k.nama[lang], ket: [k.ket[lang], k.peran[lang]].filter(Boolean).join(", ") })),
        )}
        teks={{ ...t.pencapaian, tutupGambar: t.tutupGambar }}
      />
    </section>
  )
}
