import "server-only"

/** Upstash Redis dari Vercel Marketplace. Namanya tergantung cara menghubungkannya. */
export function redis() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? { url, token } : null
}

export async function perintah(isi: (string | number)[][]): Promise<unknown[]> {
  const r = redis()
  if (!r) throw new Error("Redis belum terhubung")
  const respons = await fetch(`${r.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${r.token}` },
    body: JSON.stringify(isi),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  })
  if (!respons.ok) throw new Error(`Redis menjawab ${respons.status}`)
  return ((await respons.json()) as { result?: unknown; error?: string }[]).map((h) => {
    if (h.error) throw new Error(h.error)
    return h.result
  })
}
