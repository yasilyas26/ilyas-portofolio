import { baca } from "@/lib/simpanan"

const TIPE: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  png: "image/png",
  pdf: "application/pdf",
}

export async function GET(_: Request, { params }: RouteContext<"/media/[nama]">) {
  const { nama } = await params
  const cocok = /^[a-f0-9-]{36}\.(webp|jpg|png|pdf)$/.exec(nama)
  const isi = cocok && (await baca(`media/${nama}`))
  if (!isi) return new Response(null, { status: 404 })

  // Nama file acak dan isinya tidak pernah berubah, jadi aman di-cache lama.
  return new Response(new Uint8Array(isi), {
    headers: {
      "Content-Type": TIPE[cocok[1]],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
