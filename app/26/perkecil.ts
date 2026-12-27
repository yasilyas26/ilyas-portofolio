/** Perkecil gambar di browser supaya upload ringan. */
export async function perkecil(file: File, maks: number, maksTinggi = maks): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const skala = Math.min(1, maks / bitmap.width, maksTinggi / bitmap.height)
  const kanvas = document.createElement("canvas")
  kanvas.width = Math.round(bitmap.width * skala)
  kanvas.height = Math.round(bitmap.height * skala)
  const ctx = kanvas.getContext("2d")!
  ctx.drawImage(bitmap, 0, 0, kanvas.width, kanvas.height)
  bitmap.close()
  const jadi = (tipe: string) =>
    new Promise<Blob | null>((ok) => kanvas.toBlob(ok, tipe, 0.85))
  // Browser tanpa WebP mengembalikan PNG. Keduanya menjaga latar transparan.
  const hasil = await jadi("image/webp")
  if (!hasil) throw new Error("Gambar gagal diproses")
  return hasil
}
