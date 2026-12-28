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
  ["capcut", "M24.189 6.442V2.671l-4.535 2.383V4.91c.002-1.505-1.078-2.411-2.638-2.411H2.64C.993 2.5 0 3.407 0 4.91v3.81L6.354 12L0 15.316v3.8C0 20.595 1 21.5 2.64 21.5h14.373c1.56 0 2.639-.907 2.639-2.382v-.197l4.536 2.409v-3.828L13.64 12l10.55-5.557zM9.982 13.873l7.797 4.083H2.157zm7.741-7.828l-7.742 4.057l-7.825-4.057z"],
  ["adobepremierepro", "M10.15 8.42a2.93 2.93 0 00-1.18-.2 13.9 13.9 0 00-1.09.02v3.36l.39.02h.53c.39 0 .78-.06 1.15-.18.32-.09.6-.28.82-.53.21-.25.31-.59.31-1.03a1.45 1.45 0 00-.93-1.46zM19.75.3H4.25A4.25 4.25 0 000 4.55v14.9c0 2.35 1.9 4.25 4.25 4.25h15.5c2.35 0 4.25-1.9 4.25-4.25V4.55C24 2.2 22.1.3 19.75.3zm-7.09 11.65c-.4.56-.96.98-1.61 1.22-.68.25-1.43.34-2.25.34l-.5-.01-.43-.01v3.21a.12.12 0 01-.11.14H5.82c-.08 0-.12-.04-.12-.13V6.42c0-.07.03-.11.1-.11l.56-.01.76-.02.87-.02.91-.01c.82 0 1.5.1 2.06.31.5.17.96.45 1.34.82.32.32.57.71.73 1.14.15.42.23.85.23 1.3 0 .86-.2 1.57-.6 2.13zm6.82-3.15v1.95c0 .08-.05.11-.16.11a4.35 4.35 0 00-1.92.37c-.19.09-.37.21-.51.37v5.1c0 .1-.04.14-.13.14h-1.97a.14.14 0 01-.16-.12v-5.58l-.01-.75-.02-.78c0-.23-.02-.45-.04-.68a.1.1 0 01.07-.11h1.78c.1 0 .18.07.2.16a3.03 3.03 0 01.13.92c.3-.35.67-.64 1.08-.86a3.1 3.1 0 011.52-.39c.07-.01.13.04.14.11v.04z"],
  ["adobeaftereffects", "M8.54 10.73c-.1-.31-.19-.61-.29-.92s-.19-.6-.27-.89c-.08-.28-.15-.54-.22-.78h-.02c-.09.43-.2.86-.34 1.29-.15.48-.3.98-.46 1.48-.13.51-.29.98-.44 1.4h2.54c-.06-.21-.14-.46-.23-.72-.09-.27-.18-.56-.27-.86zm8.58-.29c-.55-.03-1.07.26-1.33.76-.12.23-.19.47-.22.72h2.109c.26 0 .45 0 .57-.01.08-.01.16-.03.23-.08v-.1c0-.13-.021-.25-.061-.37-.178-.56-.708-.94-1.298-.92zM19.75.3H4.25C1.9.3 0 2.2 0 4.55v14.9c0 2.35 1.9 4.25 4.25 4.25h15.5c2.35 0 4.25-1.9 4.25-4.25V4.55C24 2.2 22.1.3 19.75.3zm-7.04 16.511h-2.09c-.07.01-.14-.041-.16-.11l-.82-2.4H5.92l-.76 2.36c-.02.09-.1.15-.19.14H3.09c-.11 0-.14-.06-.11-.18L6.2 7.39c.03-.1.06-.19.1-.31.04-.21.06-.43.06-.65-.01-.05.03-.1.08-.11h2.59c.07 0 .12.03.13.08l3.65 10.25c.03.11.001.161-.1.161zm7.851-3.991c-.021.189-.031.33-.041.42-.01.07-.069.13-.14.13-.06 0-.17.01-.33.021-.159.02-.35.029-.579.029-.23 0-.471-.04-.73-.04h-3.17c.039.31.14.62.31.89.181.271.431.48.729.601.4.17.841.26 1.281.25.35-.011.699-.04 1.039-.11.311-.039.61-.119.891-.23.05-.039.08-.02.08.08v1.531c0 .039-.01.08-.021.119-.021.03-.04.051-.069.07-.32.14-.65.24-1 .3-.471.09-.94.13-1.42.12-.761 0-1.4-.12-1.92-.35-.49-.211-.921-.541-1.261-.95-.319-.39-.55-.83-.69-1.31-.14-.471-.209-.961-.209-1.461 0-.539.08-1.07.25-1.59.16-.5.41-.96.75-1.37.33-.4.739-.72 1.209-.95.471-.23 1.03-.31 1.67-.31.531-.01 1.06.09 1.55.31.41.18.77.45 1.05.8.26.34.47.72.601 1.14.129.4.189.81.189 1.22 0 .24-.01.45-.019.64z"],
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
  adobepremierepro: (d) => [{ d: ISI_KOTAK, warna: "#9999FF" }, { d, warna: "#00005B" }],
  adobeaftereffects: (d) => [{ d: ISI_KOTAK, warna: "#9999FF" }, { d, warna: "#00005B" }],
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
