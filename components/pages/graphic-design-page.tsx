import type { Metadata } from "next"
import { HematLayar } from "@/components/hemat-layar"
import { HeroGrafis } from "@/components/hero-graphic-design"
import { KaryaGrafis } from "@/components/karya-graphic-design"
import { KeahlianGrafis } from "@/components/keahlian-graphic-design"
import { KontakGrafis } from "@/components/kontak-graphic-design"
import { KursorPemandu } from "@/components/kursor-pemandu"
import { KursorSaya } from "@/components/kursor-saya"
import { PencapaianGrafis } from "@/components/pencapaian-graphic-design"
import { PengalamanGrafis } from "@/components/pengalaman-graphic-design"
import { PitaGrafis } from "@/components/pita-graphic-design"
import { TentangGrafis } from "@/components/tentang-graphic-design"
import { GulirTujuan } from "@/components/ui/gulir-tujuan"
import { dictionaries, isLocale, type Locale } from "@/content/site"
import { alamatGrafis, type BagianGrafis } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"
import { getLogo } from "@/lib/logo-khusus"

/** Metadata halaman ini. Bagiannya punya judul sendiri, tetapi isinya sama jadi canonical-nya tetap satu. */
export async function metadataGrafis(lang: string, bagian?: BagianGrafis): Promise<Metadata> {
  if (!isLocale(lang)) return {}
  const { portofolio, grafis } = await getIsi()
  const t = dictionaries[lang]
  const nama = bagian && (bagian === "pencapaian" ? t.pencapaian.judul : t[bagian])
  return {
    title: nama ? `${nama}, Graphic Designer` : "Graphic Designer",
    // Selama kartunya off atau belum ada karyanya, belum perlu muncul di mesin pencari.
    robots: { index: portofolio.grafisAktif && grafis.karya.length > 0 },
    alternates: { canonical: alamatGrafis(lang), languages: { id: alamatGrafis("id", bagian), en: alamatGrafis("en", bagian) } },
  }
}

/** Portofolio Graphic Designer: hero, keahlian, Tentang, Pengalaman, Pencapaian, Karya, dan Kontak. Gayanya di globals.css (.grafis).
    `bagian`: langsung digulir ke bagian itu, untuk alamat seperti /id/graphic-design/karya. */
export async function GrafisPage({ lang, bagian }: { lang: Locale; bagian?: BagianGrafis }) {
  const t = dictionaries[lang]
  const { grafis, beranda, pengalaman, organisasi, kontak } = await getIsi()
  const { karya } = grafis

  return (
    <>
      <GulirTujuan bagian={bagian} />
      <HeroGrafis
        lang={lang}
        judul={grafis.judul[lang]}
        nama={grafis.nama}
        panggilan={beranda.panggilan}
        foto={beranda.foto.src}
        tentang={{
          judul: t.tentang,
          status: beranda.statusAktif ? beranda.status[lang] : "",
          // Tanpa tanda gambar dan garis bawahnya, yang hanya dipakai di bagian Tentang.
          teks: grafis.tentang[lang].replace(/\[\w+\]\s*/g, "").replace(/_(.+?)_/g, "$1"),
          keahlian: grafis.keahlian.map((k) => k.nama[lang]),
          lanjut: t.selengkapnya,
        }}
        ajakan={karya.length ? { bagian: "karya", teks: t.lihatKarya } : { bagian: "kontak", teks: t.hubungiSaya }}
        tempat={{ judul: t.pernahBersama, daftar: grafis.perusahaan }}
      />
      <KeahlianGrafis
        judul={t.keahlian}
        keahlian={grafis.keahlian.map((k) => k.nama[lang])}
        labelTools={t.tools}
        tools={grafis.tools}
        logoTools={await getLogo(grafis.tools)}
      />
      <TentangGrafis
        judul={t.tentang}
        panggilan={beranda.panggilan}
        status={beranda.statusAktif ? beranda.status[lang] : ""}
        teks={grafis.tentang[lang]}
        logo={grafis.perusahaan.flatMap((c) => c.logo || [])}
        foto={beranda.foto.src}
        karya={karya[0]?.gambar.src}
      />
      {(pengalaman.daftar.length > 0 || organisasi.daftar.length > 0) && <PengalamanGrafis kolom={[pengalaman, organisasi]} lang={lang} />}
      {grafis.pencapaian.length > 0 && <PencapaianGrafis daftar={grafis.pencapaian} ket={grafis.pencapaianKet[lang]} perusahaan={grafis.perusahaan} tempat={grafis.tempat} lang={lang} />}
      <PitaGrafis judul={beranda.judulLogo[lang]} perusahaan={grafis.perusahaan} />
      {karya.length > 0 && <KaryaGrafis karya={karya} judul={t.karyaTerpilih} lang={lang} />}
      <KontakGrafis lang={lang} kontak={kontak} />
      <KursorPemandu nama={beranda.panggilan} obrolan={t.obrolan} />
      <KursorSaya nama="Me" />
      <HematLayar />
    </>
  )
}
