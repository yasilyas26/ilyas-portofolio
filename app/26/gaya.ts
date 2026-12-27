// Lapisan panel: latar halaman, kartu di atasnya, lalu isi di dalam kartu. Di tema gelap urutan terangnya dibalik.
export const latarPanel = "bg-muted dark:bg-background"
export const kartu = "rounded-3xl bg-background dark:bg-muted"
export const isiKartu = "bg-muted dark:bg-background"

export const kolom =
  "mt-1.5 w-full rounded-xl border bg-muted px-3 py-2.5 text-base placeholder:text-muted-foreground dark:bg-background"
export const tombol =
  "cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-60"
export const tombolGaris =
  "cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors hover:bg-foreground/10 disabled:cursor-default disabled:opacity-60"

/** Warna penanda di dasbor. Tulisan di atasnya selalu gelap. */
export const WARNA = { ungu: "#a5a6ff", hijau: "#9be29b", merah: "#ff8a8a", jingga: "#ffb570" } as const
