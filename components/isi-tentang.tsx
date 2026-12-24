import { BagianKontribusi } from "@/components/bagian-kontribusi"
import { Reveal } from "@/components/ui/reveal"
import { dictionaries, type Locale } from "@/content/site"
import { getIsi } from "@/lib/isi"
import { logoBerwarna } from "@/lib/logo"

/** Bio, kemampuan teknis, dan kontribusi GitHub. Isi bagian tentang di beranda. */
export async function IsiTentang({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { bio, kelompokSkill } = (await getIsi()).tentang
  const logo = logoBerwarna(kelompokSkill.flatMap((k) => k.isi))

  return (
    <>
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2">
        <div className="max-w-prose space-y-4 text-lg leading-relaxed">
          {bio[lang].split(/\n\s*\n/).map((paragraf, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <p>{paragraf}</p>
            </Reveal>
          ))}
        </div>
        {kelompokSkill.length > 0 && <div>
          <Reveal>
            <h3 className="text-xl font-medium tracking-tight">{t.kemampuan}</h3>
          </Reveal>
          <div className="mt-5 space-y-6">
            {kelompokSkill.map(({ nama, isi }, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <h4 className="text-sm text-muted-foreground">{nama[lang]}</h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {isi.map((skill) => (
                    <li key={skill} className="flex items-center gap-2 rounded-full bg-foreground/10 px-4 py-2 text-sm font-medium">
                      {logo[skill] && (
                        <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0">
                          {logo[skill].map(({ d, warna }) => <path key={warna} d={d} fill={warna} />)}
                        </svg>
                      )}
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
        className="mt-14"
        kelasJudul="text-xl font-medium tracking-tight"
      />
    </>
  )
}
