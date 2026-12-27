import "server-only"
import * as ikon from "simple-icons"

/** Nama yang ditulis sedikit berbeda, seperti "Next.js" dan "nextjs", kuncinya sama. */
export const kunciLogo = (nama: string) => nama.toLowerCase().replace(/[^a-z0-9+#]/g, "")

// Logo yang tidak ada di Simple Icons.
const TAMBAHAN: [string, string][] = [
  [
    "midtrans",
    "M.9 6.2a1.6 1.6 0 0 1 3.2 0v11.6a1.6 1.6 0 0 1-3.2 0zM10.4 1.6a1.6 1.6 0 0 1 3.2 0v20.8a1.6 1.6 0 0 1-3.2 0zM19.9 6.2a1.6 1.6 0 0 1 3.2 0v11.6a1.6 1.6 0 0 1-3.2 0z",
  ],
  ["adobeillustrator", "M4.12 0H19.88A4.12 4.12 0 0 1 24 4.12V19.88A4.12 4.12 0 0 1 19.88 24H4.12A4.12 4.12 0 0 1 0 19.88V4.12A4.12 4.12 0 0 1 4.12 0zM4.01 17.46H7.22L7.74 15.79H11.89L12.41 17.46H15.73L11.74 6.34H8.12zM9.82 9.41L10.99 13.01H8.64zM16.14 8.7V17.46H19.12V8.7zM17.62 5.74A1.59 1.39 0 0 0 17.62 8.51A1.59 1.39 0 0 0 17.62 5.74z"],
  ["adobephotoshop", "M4.22 0H19.78A4.22 4.22 0 0 1 24 4.22V19.78A4.22 4.22 0 0 1 19.78 24H4.22A4.22 4.22 0 0 1 0 19.78V4.22A4.22 4.22 0 0 1 4.22 0zM4.82 5.69V16.76H7.09V13.29C10.67 13.42 12.62 12 12.62 9.42C12.62 7 11 5.62 8.22 5.62zM7.09 7.71L8.27 7.69C9.6 7.69 10.38 8.31 10.38 9.42C10.38 10.62 9.56 11.24 8.13 11.24L7.09 11.22zM19 8.58C18.4 8.29 17.56 8.18 16.71 8.18C14.73 8.18 13.53 9.29 13.53 10.8C13.53 12.11 14.44 12.89 15.98 13.51C16.84 13.84 17.27 14.09 17.27 14.44C17.27 14.82 16.89 15 16.16 15C15.27 15 14.33 14.76 13.58 14.29V16.36C14.22 16.71 15.11 16.93 16.07 16.93C18.22 16.93 19.49 15.78 19.49 14.22C19.49 12.89 18.78 12.29 17.07 11.6C16.11 11.22 15.69 10.98 15.69 10.62C15.69 10.24 16.04 10.07 16.71 10.07C17.49 10.07 18.33 10.24 19 10.58z"],
]

const semua = new Map([
  ...Object.values(ikon).map((i): [string, string] => [kunciLogo(i.title), i.path]),
  ...TAMBAHAN,
])

/** Path SVG (24x24) untuk tiap teknologi yang logonya ada di Simple Icons. */
function logoTeknologi(daftar: string[]) {
  const hasil: Record<string, string> = {}
  for (const nama of daftar) {
    const k = kunciLogo(nama)
    // "Vue" dan "HTML" tercatat sebagai "Vue.js" dan "HTML5".
    const path = semua.get(k) ?? semua.get(`${k}js`) ?? semua.get(`${k}5`)
    if (path) hasil[nama] = path
  }
  return hasil
}

export type BagianLogo = { d: string; warna: string }
/** SVG berwarna, atau alamat gambar yang diupload dari /26. */
export type Logo = BagianLogo[] | string

// Isi huruf pada logo kotak, yang di Simple Icons hanya berupa lubang.
const ISI_KOTAK = "M2 2h20v20H2z"

// Logo dengan lebih dari satu warna. Yang ditulis dulu ada di bawah.
const WARNA_KHUSUS: Record<string, (path: string) => BagianLogo[]> = {
  figma: () => [
    { d: "M8 0h4v8H8a4 4 0 0 1 0-8z", warna: "#F24E1E" },
    { d: "M12 0h4a4 4 0 0 1 0 8h-4z", warna: "#FF7262" },
    { d: "M8 8h4v8H8a4 4 0 0 1 0-8z", warna: "#A259FF" },
    { d: "M16 8a4 4 0 0 1 0 8 4 4 0 0 1 0-8z", warna: "#1ABCFE" },
    { d: "M8 16h4v4a4 4 0 1 1-4-4z", warna: "#0ACF83" },
  ],
  adobeillustrator: (d) => [{ d: ISI_KOTAK, warna: "#FF9A00" }, { d, warna: "#330000" }],
  adobephotoshop: (d) => [{ d: ISI_KOTAK, warna: "#31A8FF" }, { d, warna: "#001E36" }],
  javascript: (d) => [{ d: ISI_KOTAK, warna: "#000000" }, { d, warna: "#F7DF1E" }],
  typescript: (d) => [{ d: ISI_KOTAK, warna: "#FFFFFF" }, { d, warna: "#3178C6" }],
}

const warnaMerek = new Map(Object.values(ikon).map((i) => [i.path, i.hex]))

/** Seperti logoTeknologi, dengan warna mereknya. Merek yang hitam mengikuti warna teks supaya terlihat di tema gelap. */
export function logoBerwarna(daftar: string[]) {
  return Object.fromEntries(
    Object.entries(logoTeknologi(daftar)).map(([nama, d]): [string, BagianLogo[]] => {
      const hex = warnaMerek.get(d)
      const warna = hex && hex !== "000000" ? `#${hex}` : "currentColor"
      return [nama, WARNA_KHUSUS[kunciLogo(nama)]?.(d) ?? [{ d, warna }]]
    }),
  )
}
