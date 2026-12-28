"use client"

import {
  ArrowLeftRight, Briefcase, ExternalLink, FileDown, FolderOpen, GraduationCap, House, LayoutDashboard, LogOut, Mail, PanelsTopLeft, UserRound, Users,
  type LucideIcon,
} from "lucide-react"
import { usePathname } from "next/navigation"
import { useEffect, useState, useTransition } from "react"
import { TANDA_PEMILIK } from "@/components/hitung-kunjungan"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Avatar } from "@/components/ui/avatar"
import type { IsiSitus } from "@/content/isi"
import type { Proyek } from "@/content/proyek"
import type { Changelog } from "@/lib/changelog"
import type { Kunjungan } from "@/lib/kunjungan"
import { BAGIAN, type KelompokGrafis } from "@/lib/skema-isi"
import { cn } from "@/lib/utils"
import { keluar } from "./actions"
import { BuatPdf } from "./buat-pdf"
import { Dasbor } from "./dasbor"
import { DasborGrafis } from "./dasbor-grafis"
import { EditorBagian } from "./editor-bagian"
import { isiKartu, kartu } from "./gaya"
import { ALAMAT, tabDari, type Tab } from "./menu"
import { useKonfirmasi } from "./konfirmasi"
import { MenuHp } from "./menu-hp"
import { PanelProyek } from "./panel-proyek"
import { Pilih } from "./pilih"

type Menu = { id: Tab; nama: string; ikon: LucideIcon }

const PILIH: Menu = { id: "pilih", nama: "Ganti", ikon: ArrowLeftRight }

// Urutannya sama dengan urutan bagian di situs. Namanya pendek, supaya muat di bawah ikonnya.
const RUANG: { nama: string; menu: Menu[]; utamaHp: Tab[] }[] = [
  {
    nama: "UI/UX & Web Dev",
    menu: [
      { id: "dasbor", nama: "Dashboard", ikon: LayoutDashboard },
      { id: "beranda", nama: "Beranda", ikon: House },
      { id: "pengalaman", nama: "Pengalaman", ikon: Briefcase },
      { id: "organisasi", nama: "Organisasi", ikon: Users },
      { id: "kuliah", nama: "Kuliah", ikon: GraduationCap },
      { id: "tentang", nama: "Tentang", ikon: UserRound },
      { id: "proyek", nama: "Proyek", ikon: FolderOpen },
      { id: "kontak", nama: "Kontak", ikon: Mail },
      PILIH,
    ],
    utamaHp: ["dasbor", "beranda", "proyek", "kontak"],
  },
  {
    nama: "Graphic Designer",
    menu: [
      { id: "dasborGrafis", nama: "Dashboard", ikon: LayoutDashboard },
      { id: "grafis", nama: "Halaman", ikon: PanelsTopLeft },
      { id: "pdf", nama: "PDF", ikon: FileDown },
      PILIH,
    ],
    utamaHp: ["dasborGrafis", "grafis", "pdf", "pilih"],
  },
]

export function Panel({
  proyek,
  isi,
  kunjungan,
  changelog,
  siapSimpan,
  situs,
}: {
  proyek: Proyek[]
  isi: IsiSitus
  kunjungan: Kunjungan
  changelog: Changelog
  siapSimpan: boolean
  /** Alamat situs, untuk link di PDF. */
  situs: string
}) {
  const tab = tabDari(usePathname().split("/").slice(2).join("/")) ?? "pilih"
  // Di /26 belum ada portofolio yang dipilih, jadi tidak ada menunya.
  const ruang = tab === "pilih" ? undefined : RUANG.find((r) => r.menu.some((m) => m.id === tab))
  // null: form tertutup, "baru": tambah, selain itu id proyek yang diedit.
  const [form, setForm] = useState<string | null>(null)
  const [bagianGrafis, setBagianGrafis] = useState<KelompokGrafis>("hero")
  const [keluarProses, mulaiKeluar] = useTransition()
  const tanya = useKonfirmasi()

  const mintaKeluar = async () => {
    const setuju = await tanya({
      judul: "Keluar dari panel?",
      pesan: "Isian yang belum disimpan akan hilang. Untuk masuk lagi, perlu email dan password.",
      ya: "Ya, keluar",
    })
    if (setuju) mulaiKeluar(() => keluar())
  }

  useEffect(() => {
    try {
      localStorage.setItem(TANDA_PEMILIK, "1")
    } catch {}
  }, [])

  const pindah = (id: Tab) => {
    // Bukan router.push: panelnya tetap terpasang, jadi isian yang belum disimpan tidak hilang.
    if (id !== tab) window.history.pushState(null, "", ["/26", ALAMAT[id]].filter(Boolean).join("/"))
    window.scrollTo(0, 0)
  }

  return (
    <div className={cn(ruang && "max-lg:pb-28 lg:grid lg:grid-cols-[6rem_minmax(0,1fr)] lg:gap-4")}>
      {/* Layar lebar: ikon di samping. HP: navbar di bawah. */}
      {ruang && <MenuHp key={ruang.nama} menu={ruang.menu} utama={ruang.utamaHp} tab={tab} onPindah={pindah} />}
      {ruang && <aside
        className={cn(
          kartu,
          "sticky top-4 flex h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-y-auto px-2 py-4 max-lg:hidden",
        )}
      >
        <span aria-hidden className="mx-3 mb-3 border-b pb-3 text-center text-3xl leading-none font-bold tracking-tighter">
          I<span className="text-primary">.</span>
        </span>
        <nav aria-label={`Menu ${ruang.nama}`} className="flex flex-col gap-1">
          {ruang.menu.map(({ id, nama, ikon: Ikon }) => {
            const aktif = tab === id
            return (
              <button
                key={id}
                type="button"
                aria-current={aktif ? "page" : undefined}
                onClick={() => pindah(id)}
                className={cn(
                  "group flex shrink-0 cursor-pointer flex-col items-center gap-1 rounded-2xl px-2 py-1 text-xs transition-colors",
                  aktif ? "font-bold text-foreground" : "font-medium text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full transition-colors",
                    aktif ? "bg-primary text-primary-foreground" : "group-hover:bg-foreground/10",
                  )}
                >
                  <Ikon aria-hidden className="size-[1.125rem]" />
                </span>
                {nama}
              </button>
            )
          })}
        </nav>
      </aside>}

      <div className="min-w-0 space-y-3 lg:space-y-4">
        <header
          className={cn(
            kartu,
            "sticky top-3 z-10 flex items-center justify-between gap-3 border p-2 shadow-xl shadow-black/20 sm:top-4 sm:p-3",
          )}
        >
          <h1 className="flex min-w-0 items-center gap-3 font-semibold">
            <Avatar key={isi.beranda.foto.src} src={isi.beranda.foto.src} className="size-10" />
            <span className="min-w-0">
              <span className="block truncate">Panel admin</span>
              {ruang && <span className="block truncate text-sm font-normal text-muted-foreground">{ruang.nama}</span>}
            </span>
          </h1>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href="/"
              target="_blank"
              aria-label="Lihat situs"
              className={cn(isiKartu, "flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:text-primary sm:px-4")}
            >
              <ExternalLink aria-hidden className="size-4" />
              <span className="max-sm:hidden">Lihat situs</span>
            </a>
            <ThemeToggle label="Ganti tema terang atau gelap" />
            <button
              type="button"
              aria-label="Keluar"
              disabled={keluarProses}
              onClick={mintaKeluar}
              className={cn(isiKartu, "flex h-9 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-medium transition-colors hover:text-primary sm:px-4")}
            >
              <LogOut aria-hidden className="size-4" />
              <span className="max-sm:hidden">Keluar</span>
            </button>
          </div>
        </header>

        <div className="min-w-0">
          {!siapSimpan && (
            <p role="alert" className="mb-4 rounded-2xl border border-primary p-4 text-sm">
              Perubahan belum bisa disimpan. Buka proyek ini di Vercel, masuk ke tab Storage, lalu buat Blob store privat.
            </p>
          )}
          {/* Semua tetap terpasang, supaya isian yang belum disimpan tidak hilang saat pindah menu. */}
          <section hidden={tab !== "pilih"}>
            <Pilih isi={isi} changelog={changelog} onBuka={pindah} />
          </section>
          <section hidden={tab !== "dasborGrafis"}>
            <DasborGrafis
              isi={isi}
              onBuka={pindah}
              onBagian={(id) => {
                setBagianGrafis(id)
                pindah("grafis")
              }}
            />
          </section>
          <section hidden={tab !== "pdf"}>
            <BuatPdf isi={isi} situs={situs} aktif={tab === "pdf"} onBuka={pindah} />
          </section>
          <section hidden={tab !== "dasbor"}>
            <Dasbor
              proyek={proyek}
              isi={isi}
              kunjungan={kunjungan}
              changelog={changelog}
              onBuka={pindah}
              onProyek={(id) => {
                setForm(id)
                pindah("proyek")
              }}
            />
          </section>
          <section hidden={tab !== "proyek"}>
            <PanelProyek daftar={proyek} buka={form} setBuka={setForm} />
          </section>
          {BAGIAN.filter((id) => id !== "portofolio" && id !== "tampilan").map((id) => (
            <section key={id} hidden={tab !== id} className={cn(kartu, "p-4 sm:p-6")}>
              <EditorBagian
                bagian={id}
                nilai={isi[id]}
                kelompok={id === "grafis" ? { buka: bagianGrafis, setBuka: setBagianGrafis } : undefined}
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
