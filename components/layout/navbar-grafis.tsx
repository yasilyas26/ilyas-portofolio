import { Suspense } from "react"
import { CentangBiru } from "@/components/centang-biru"
import { LangSwitch } from "@/components/layout/lang-switch"
import { MenuGrafis } from "@/components/layout/menu-grafis"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Avatar } from "@/components/ui/avatar"
import { TautanBagian } from "@/components/ui/tautan-bagian"
import { TautanHero } from "@/components/ui/tautan-hero"
import { dictionaries, type Locale } from "@/content/site"
import { alamatGrafis } from "@/lib/i18n"
import { getIsi } from "@/lib/isi"

/** Navbar portofolio Graphic Designer. Pil yang melayang di atas halaman: nama, menu, lalu bahasa, tema, dan kontak. Di tablet tegak menunya jadi satu tombol, di HP hanya nama dan tombol itu. */
export async function NavbarGrafis({ lang }: { lang: Locale }) {
  const t = dictionaries[lang]
  const { beranda, grafis, pengalaman, organisasi } = await getIsi()

  return (
    <header className="pointer-events-none sticky top-0 z-40">
      <div className="flex h-18 items-center justify-between gap-3 px-4 *:pointer-events-auto sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <TautanHero
          lang={lang}
          ke={alamatGrafis(lang)}
          aria-label={`${beranda.panggilan}, ${t.beranda}`}
          className="flex h-12 w-fit shrink-0 -rotate-2 items-center gap-2 rounded-full border-2 border-[#17141f] bg-(--kuning) p-1 pr-4 text-lg font-bold tracking-tight text-[#17141f] transition-transform hover:rotate-0 motion-reduce:transition-none"
        >
          <Avatar src={beranda.foto.src} />
          <span className="flex items-center gap-1.5">
            {beranda.panggilan}
            <CentangBiru />
          </span>
        </TautanHero>
        <MenuGrafis
          label={t.menu}
          tutupMenu={t.tutupMenu}
          tema={t.tema}
          gantiTema={t.gantiTema}
          ajakan={t.hubungiSaya}
          lang={lang}
          menu={[
            { id: "beranda", nama: t.beranda },
            { id: "tentang", nama: t.tentang },
            ...(pengalaman.daftar.length || organisasi.daftar.length ? [{ id: "pengalaman" as const, nama: t.pengalaman }] : []),
            ...(grafis.karya.length ? [{ id: "karya" as const, nama: t.karya }] : []),
            { id: "kontak", nama: t.kontak },
          ]}
        />
        <div className="flex shrink-0 items-center gap-2 max-md:hidden md:max-lg:ml-auto lg:justify-self-end">
          {/* data-digulir: tombolnya tanpa kotak sendiri, karena sudah di dalam pil. */}
          <div data-digulir="" className="flex h-12 items-center rounded-full border-2 border-[#17141f] bg-(--latar) px-1 dark:border-white/25">
            <Suspense>
              <LangSwitch lang={lang} label={t.pilihBahasa} />
            </Suspense>
            <ThemeToggle label={t.gantiTema} />
          </div>
          <TautanBagian bagian="kontak" lang={lang} className="flex h-12 shrink-0 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:-rotate-3 motion-reduce:transition-none">
            {t.hubungiSaya}
          </TautanBagian>
        </div>
      </div>
    </header>
  )
}
