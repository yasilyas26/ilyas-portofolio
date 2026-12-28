import { NextResponse, type NextRequest } from "next/server"
import { isLocale, segmen, segmenGrafis, type Locale } from "@/content/site"
import { bagianGrafisDari, DEPAN, GRAFIS, halamanDari, WEB } from "@/lib/i18n"

const COOKIE = "lang"
const COOKIE_PINTU = "pintu"
const SETAHUN = 60 * 60 * 24 * 365

/**
 * Admin disembunyikan kalau ADMIN_PINTU diisi: buka /26?kunci=... sekali di tiap browser.
 * Hasil null berarti pengunjung biasa, yang diperlakukan seperti membuka alamat yang tidak ada.
 */
function pintuAdmin(request: NextRequest): NextResponse | null {
  const kunci = process.env.ADMIN_PINTU
  if (!kunci || request.cookies.get(COOKIE_PINTU)?.value === kunci) return NextResponse.next()
  if (request.nextUrl.searchParams.get("kunci") !== kunci) return null

  // Kuncinya dibuang dari alamat supaya tidak ikut terlihat atau tersalin.
  const url = request.nextUrl.clone()
  url.searchParams.delete("kunci")
  const response = NextResponse.redirect(url)
  response.cookies.set(COOKIE_PINTU, kunci, {
    maxAge: SETAHUN,
    sameSite: "lax",
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
  })
  return response
}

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
  if (awalan === "26") {
    const response = pintuAdmin(request)
    if (response) return response
  }

  const lang = isLocale(awalan) ? awalan : deteksi(request)
  const bagian = (isLocale(awalan) ? sisa : [awalan, ...sisa]).filter(Boolean)
  // Alamat lama tanpa portofolionya tetap jalan: /en/about menjadi /en/ui-ux-web/about.
  const lama = halamanDari(bagian[0]) !== null
  if (lama) bagian.unshift(WEB)
  // /id dan /en membuka layar pilih portofolio.
  const kosong = bagian.length === 0
  if (kosong) bagian.push(DEPAN)
  // Segmen bahasa lain diganti dengan milik bahasa ini: /en/ui-ux-web/tentang menjadi /en/ui-ux-web/about.
  const halaman = bagian[0] === WEB ? halamanDari(bagian[1]) : null
  const grafis = bagian[0] === GRAFIS ? bagianGrafisDari(bagian[1]) : null
  const segmenBenar = halaman ? segmen[lang][halaman] : grafis ? segmenGrafis[lang][grafis] : bagian[1]
  const cocok = !lama && !kosong && segmenBenar === bagian[1]
  if (segmenBenar) bagian[1] = segmenBenar

  if (isLocale(awalan) && cocok) {
    // Alamat berawalan bahasa menjadi pilihan manual.
    const response = NextResponse.next()
    if (request.cookies.get(COOKIE)?.value !== awalan) {
      response.cookies.set(COOKIE, awalan, {
        maxAge: SETAHUN,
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
  // Lewati aset internal, API, dan file (yang punya titik). Admin selalu diperiksa, termasuk yang bertitik.
  matcher: ["/((?!_next|api/|.*\\..*).*)", "/26/:path*"],
}
