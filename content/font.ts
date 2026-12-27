/** Font untuk seluruh situs, dipilih di /26. File fontnya dipasang di lib/font.ts. */
export const FONT = [
  { id: "satoshi", nama: "Satoshi" },
  { id: "jakarta", nama: "Plus Jakarta Sans" },
  { id: "inter", nama: "Inter" },
  { id: "manrope", nama: "Manrope" },
  { id: "dm-sans", nama: "DM Sans" },
  { id: "outfit", nama: "Outfit" },
] as const

/** Font untuk satu tulisan saja, misalnya satu baris judul. */
export const FONT_TULISAN: { id: string; nama: string }[] = [
  { id: "", nama: "Ikut font situs" },
  ...FONT,
  { id: "cormorant", nama: "Cormorant (miring)" },
  { id: "geist-mono", nama: "Geist Mono (seperti ketikan)" },
]

// Ditulis utuh, supaya kelasnya ditemukan Tailwind.
const KELAS: Record<string, string> = {
  satoshi: "[font-family:var(--font-satoshi)]",
  jakarta: "[font-family:var(--font-jakarta)]",
  inter: "[font-family:var(--font-inter)]",
  manrope: "[font-family:var(--font-manrope)]",
  "dm-sans": "[font-family:var(--font-dm-sans)]",
  outfit: "[font-family:var(--font-outfit)]",
  "geist-mono": "font-mono",
  // Huruf Cormorant kecil, jadi dibesarkan supaya setinggi teks di sebelahnya.
  cormorant: "font-serif text-[1.22em] leading-[0] font-medium tracking-tight italic",
}

export const kelasTulisan = (font: string) => KELAS[font] ?? ""
