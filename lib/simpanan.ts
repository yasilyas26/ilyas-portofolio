import "server-only"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { del, get, put } from "@vercel/blob"

// Di Vercel file disimpan di Vercel Blob (privat). Di komputer sendiri, di folder data/.
const pakaiBlob = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

const lokal = (nama: string) =>
  path.join(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "data", nama)

export const bisaMenyimpan = () => pakaiBlob() || !process.env.VERCEL

/** null hanya kalau file memang tidak ada. Galat lain dilempar supaya data tidak tertimpa. */
export async function baca(nama: string): Promise<Buffer | null> {
  if (pakaiBlob()) {
    const hasil = await get(nama, { access: "private", useCache: false })
    if (!hasil?.stream) return null
    return Buffer.from(await new Response(hasil.stream).arrayBuffer())
  }
  try {
    return await readFile(lokal(nama))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null
    throw e
  }
}

export async function tulis(nama: string, isi: Buffer, contentType: string) {
  if (pakaiBlob()) {
    await put(nama, isi, { access: "private", allowOverwrite: true, contentType })
    return
  }
  await mkdir(path.dirname(lokal(nama)), { recursive: true })
  await writeFile(lokal(nama), isi)
}

export async function hapus(nama: string) {
  if (pakaiBlob()) await del(nama)
  else await rm(lokal(nama), { force: true })
}
