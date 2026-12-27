import { catatKunjungan } from "@/lib/kunjungan"

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp/i

/** Dipanggil components/hitung-kunjungan.tsx, sekali per kunjungan. */
export async function POST(request: Request) {
  // Browser mengisi header ini sendiri, jadi halaman di situs lain tidak bisa ikut menambah hitungan.
  const sah = request.headers.get("sec-fetch-site") === "same-origin"
  const bot = BOT.test(request.headers.get("user-agent") ?? "bot")
  if (sah && !bot) {
    try {
      // Diisi Vercel dari lokasi pengunjung. Di komputer sendiri tidak ada.
      await catatKunjungan(request.headers.get("x-vercel-ip-country"))
    } catch (e) {
      console.error(e)
    }
  }
  return new Response(null, { status: 204 })
}
