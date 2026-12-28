import { CentangBiru } from "@/components/centang-biru"
import { tahun } from "@/components/layout/footer"
import { TautanBagian } from "@/components/ui/tautan-bagian"
import { TautanEmail } from "@/components/ui/tautan-email"
import { daftarCv } from "@/content/isi"
import { dictionaries, type Locale } from "@/content/site"
import { daftarSosmed, getIsi } from "@/lib/isi"

const LUAR = { target: "_blank", rel: "noopener noreferrer" }
const TAUTAN = "underline-offset-4 hover:underline"

/** Footer portofolio Graphic Designer: logo besar, menu, dan kontak. */
export async function FooterGrafis({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { grafis, kontak, pengalaman, organisasi } = await getIsi()
  const cv = daftarCv(kontak).find((c) => c.href && c.href === kontak.cvGrafis)

  return (
    <footer className="bg-(--film) px-4 pt-16 pb-8 text-[#f4f2ed] sm:px-8 sm:pt-20">
      <div className="mx-auto max-w-[90rem]">
        <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-12">
          <TautanBagian lang={lang} className="group flex items-end gap-5 sm:gap-7">
            <span className="sr-only">{t.beranda}: </span>
            {/* Sama dengan ikon tab, lihat app/icon.svg. */}
            <span
              aria-hidden
              className="grid size-28 shrink-0 -rotate-6 place-items-center rounded-[1.75rem] bg-[#f4f2ed] text-[5.5rem] leading-none font-black tracking-tighter text-[#17141f] transition-transform duration-300 group-hover:rotate-0 motion-reduce:transition-none sm:size-40 sm:rounded-[2.5rem] sm:text-[8rem]"
            >
              <span>
                I<span className="text-[#7c4dff]">.</span>
              </span>
            </span>
            <span className="max-w-[13rem] pb-1 text-xl leading-tight font-bold tracking-tight sm:max-w-xs sm:text-3xl">
              {grafis.nama}{" "}
              <span className="inline-block align-[-0.1em]">
                <CentangBiru />
              </span>
              <span className="mt-1 block text-base font-medium tracking-normal opacity-70">Graphic Designer</span>
            </span>
          </TautanBagian>
          <nav aria-label={t.navigasiBawah} className="flex flex-wrap gap-x-14 gap-y-10 font-semibold">
            <ul className="space-y-3">
              {[
                { id: "tentang" as const, nama: t.tentang },
                ...(pengalaman.daftar.length || organisasi.daftar.length ? [{ id: "pengalaman" as const, nama: t.pengalaman }] : []),
                ...(grafis.karya.length ? [{ id: "karya" as const, nama: t.karya }] : []),
                { id: "kontak" as const, nama: t.kontak },
              ].map((m) => (
                <li key={m.id}>
                  <TautanBagian bagian={m.id} lang={lang} className={TAUTAN}>
                    {m.nama}
                  </TautanBagian>
                </li>
              ))}
            </ul>
            <ul className="space-y-3">
              <li>
                <TautanEmail email={kontak.email} className={TAUTAN}>
                  Email
                </TautanEmail>
              </li>
              {daftarSosmed(kontak).map((s) => (
                <li key={s.label}>
                  <a href={s.href} {...LUAR} className={TAUTAN}>
                    {s.label}
                  </a>
                </li>
              ))}
              {cv && (
                <li>
                  <a href={cv.href} download={cv.file} className={TAUTAN}>
                    {t.unduhCv}
                  </a>
                </li>
              )}
            </ul>
          </nav>
        </div>
        <p className="mt-14 border-t border-white/20 pt-6 text-sm opacity-75">
          © {await tahun()} {grafis.nama}. {t.hakCipta}
        </p>
      </div>
    </footer>
  )
}
