import "server-only"
import type { Catatan } from "@/lib/changelog"
import { ZONA_WAKTU } from "@/lib/waktu"

const waktuJakarta = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: ZONA_WAKTU })

async function kirim(nama: string, url: string, isi: object, kepala?: Record<string, string>) {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...kepala },
      body: JSON.stringify(isi),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) console.error(`${nama} login gagal dikirim:`, res.status, (await res.text()).slice(0, 300))
  } catch (e) {
    // Hanya jenis galatnya, karena alamat Telegram berisi token bot.
    console.error(`${nama} login gagal dikirim:`, e instanceof Error ? e.name : "tidak diketahui")
  }
}

/**
 * Kabar login lewat email (Resend) dan Telegram. Yang env-nya belum diisi dilewati.
 * Isinya teks biasa, karena nama perangkat berasal dari browser orang yang login.
 */
export async function kirimKabarLogin({ judul, rincian, waktu }: Catatan) {
  const { RESEND_API_KEY, ADMIN_EMAIL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env
  const teks = [
    `${judul}.`,
    "",
    `Waktu: ${waktuJakarta.format(new Date(waktu))} WIB`,
    ...(rincian ?? []),
    "",
    "Kalau ini bukan kamu, segera ganti password dan ADMIN_SESSION_SECRET di Vercel, lalu redeploy.",
  ].join("\n")

  await Promise.all([
    RESEND_API_KEY &&
      ADMIN_EMAIL &&
      kirim(
        "Email",
        "https://api.resend.com/emails",
        { from: "Portofolio <onboarding@resend.dev>", to: ADMIN_EMAIL, subject: judul, text: teks },
        { Authorization: `Bearer ${RESEND_API_KEY}` },
      ),
    TELEGRAM_BOT_TOKEN &&
      TELEGRAM_CHAT_ID &&
      kirim("Telegram", `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        chat_id: TELEGRAM_CHAT_ID,
        text: teks,
        link_preview_options: { is_disabled: true },
      }),
  ])
}
