import "server-only"
import type { Catatan } from "@/lib/changelog"

const waktuJakarta = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta" })

/**
 * Kabar login ke ADMIN_EMAIL lewat Resend. Tanpa RESEND_API_KEY tidak ada yang dikirim.
 * Isinya teks biasa, karena nama perangkat berasal dari browser orang yang login.
 */
export async function kirimKabarLogin({ judul, rincian, waktu }: Catatan) {
  const kunci = process.env.RESEND_API_KEY
  const tujuan = process.env.ADMIN_EMAIL
  if (!kunci || !tujuan) return
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${kunci}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portofolio <onboarding@resend.dev>",
        to: tujuan,
        subject: judul,
        text: [
          `${judul}.`,
          "",
          `Waktu: ${waktuJakarta.format(new Date(waktu))} WIB`,
          ...(rincian ?? []),
          "",
          "Kalau ini bukan kamu, segera ganti password dan ADMIN_SESSION_SECRET di Vercel, lalu redeploy.",
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) console.error("Email login gagal dikirim:", res.status, (await res.text()).slice(0, 300))
  } catch (e) {
    console.error("Email login gagal dikirim:", e)
  }
}
