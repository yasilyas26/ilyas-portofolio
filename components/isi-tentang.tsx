import { BagianKontribusi } from "@/components/bagian-kontribusi"
import { IkonLogo } from "@/components/ikon-logo"
import { TeksNyala } from "@/components/teks-nyala"
import { Reveal } from "@/components/ui/reveal"
import type { Locale } from "@/content/site"
import { getIsi } from "@/lib/isi"
import { getLogo } from "@/lib/logo-khusus"

/** Bio, kemampuan teknis, dan kontribusi GitHub. Isi bagian tentang di beranda. */
export async function IsiTentang({ lang }: { lang: Locale }) {
  const { bio, judulKemampuan, judulKontribusi, kelompokSkill } = (await getIsi()).tentang
  const logo = await getLogo(kelompokSkill.flatMap((k) => k.isi))

  return (
    <>
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="max-w-prose space-y-4 text-lg leading-relaxed">
          {bio[lang].split(/\n\s*\n/).map((paragraf, i) => (
            <TeksNyala key={i} teks={paragraf} />
          ))}
        </div>
        {kelompokSkill.length > 0 && <div>
          <Reveal>
            <h3 className="text-xl font-medium tracking-tight">{judulKemampuan[lang]}</h3>
          </Reveal>
          <div className="mt-5 space-y-6">
            {kelompokSkill.map(({ nama, isi }, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <h4 className="text-sm text-muted-foreground">{nama[lang]}</h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {isi.map((skill) => (
                    <li key={skill} className="flex items-center gap-2 rounded-full bg-foreground/10 px-4 py-2 text-sm font-medium">
                      {logo[skill] && <IkonLogo logo={logo[skill]} className="size-4 shrink-0" />}
                      {skill}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>}
      </div>
      <BagianKontribusi
        lang={lang}
        judul={judulKontribusi[lang]}
        className="mt-14"
        kelasJudul="text-xl font-medium tracking-tight"
      />
    </>
  )
}
