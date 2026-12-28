import type { IsiSitus } from "@/content/isi"

/** Layar panel. "pilih" adalah /26, sisanya milik salah satu portofolio. */
export type Tab = "pilih" | "dasbor" | "dasborGrafis" | "pdf" | "proyek" | Exclude<keyof IsiSitus, "portofolio" | "tampilan">

/** Alamat tiap layar setelah /26. Nama portofolionya sama dengan alamatnya di situs. */
export const ALAMAT: Record<Tab, string> = {
  pilih: "",
  dasbor: "ui-ux-web/dashboard",
  beranda: "ui-ux-web/beranda",
  pengalaman: "ui-ux-web/pengalaman",
  organisasi: "ui-ux-web/organisasi",
  kuliah: "ui-ux-web/kuliah",
  tentang: "ui-ux-web/tentang",
  proyek: "ui-ux-web/proyek",
  kontak: "ui-ux-web/kontak",
  dasborGrafis: "graphic-design/dashboard",
  grafis: "graphic-design/halaman",
  pdf: "graphic-design/pdf",
}

export const tabDari = (alamat: string) =>
  (Object.keys(ALAMAT) as Tab[]).find((t) => ALAMAT[t] === alamat)
