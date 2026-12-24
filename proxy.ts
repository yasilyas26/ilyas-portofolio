import { NextResponse, type NextRequest } from "next/server"
import { isLocale, segmen, type Locale } from "@/content/site"
import { halamanDari } from "@/lib/i18n"

const COOKIE = "lang"

/** Pilihan manual (cookie), lalu bahasa perangkat, lalu Indonesia. */
function deteksi(request: NextRequest): Locale {
  const pilihan = request.cookies.get(COOKIE)?.value
  if (isLocale(pilihan)) return pilihan

  const header = request.headers.get("accept-language") ?? ""
  const perangkat = header
    .split(",")
    .map((bagian) => {
      const [kode, q] = bagian.trim().split(";q=")
      return { kode: kode.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }
    })
    .sort((a, b) => b.q - a.q)
    .find((b) => isLocale(b.kode))

  return (perangkat?.kode as Locale | undefined) ?? "id"
}

export function proxy(request: NextRequest) {
  const [, awalan, ...sisa] = request.nextUrl.pathname.split("/")

  // Halaman admin tidak punya versi bahasa.
  if (awalan === "26") return NextResponse.next()

  const lang = isLocale(awalan) ? awalan : deteksi(request)
  const bagian = (isLocale(awalan) ? sisa : [awalan, ...sisa]).filter(Boolean)
  // Segmen bahasa lain diganti dengan milik bahasa ini: /en/tentang menjadi /en/about.
  const halaman = halamanDari(bagian[0])
  const cocok = !halaman || segmen[lang][halaman] === bagian[0]
  if (halaman) bagian[0] = segmen[lang][halaman]

  if (isLocale(awalan) && cocok) {
    // Alamat berawalan bahasa menjadi pilihan manual.
    const response = NextResponse.next()
    if (request.cookies.get(COOKIE)?.value !== awalan) {
      response.cookies.set(COOKIE, awalan, {
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
        httpOnly: true,
        secure: request.nextUrl.protocol === "https:",
      })
    }
    return response
  }

  const url = request.nextUrl.clone()
  url.pathname = ["", lang, ...bagian].join("/")
  return NextResponse.redirect(url)
}

export const config = {
  // Lewati aset internal dan file (yang punya titik).
  matcher: ["/((?!_next|.*\\..*).*)"],
}
