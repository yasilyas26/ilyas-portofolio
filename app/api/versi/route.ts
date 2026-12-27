import { createHash } from "node:crypto"
import { cacheLife, cacheTag } from "next/cache"
import { bacaIsi, TAG_ISI } from "@/lib/isi"
import { bacaLogoKhusus, TAG_LOGO } from "@/lib/logo-khusus"
import { bacaProyekTampil, TAG_PROYEK } from "@/lib/proyek"

/** Berganti setiap isi situs disimpan dari /26 atau situsnya dideploy ulang. */
async function versi() {
  "use cache"
  cacheTag(TAG_ISI, TAG_PROYEK, TAG_LOGO)
  cacheLife("minutes")
  const isi = await Promise.all([bacaIsi(), bacaProyekTampil(), bacaLogoKhusus()])
  return createHash("sha256")
    .update(JSON.stringify([process.env.VERCEL_DEPLOYMENT_ID, isi]))
    .digest("hex")
    .slice(0, 16)
}

/** Dipanggil components/kabar-baru.tsx. Hanya sidiknya yang dikirim, bukan isinya. */
export async function GET() {
  // Disimpan sebentar di CDN, supaya banyak pengunjung tidak berarti banyak permintaan ke server.
  return Response.json({ versi: await versi() }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=15" } })
}
