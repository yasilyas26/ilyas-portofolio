import Image from "next/image"

/** Logo perusahaan di kotak putih, supaya yang hitam tetap terbaca di tema gelap. Kotaknya seragam, supaya logo yang lebar tidak tampak lebih besar dari yang lain. */
export function LogoTempat({ src }: { src: string }) {
  return (
    <span className="block h-9 w-14 shrink-0 rounded-lg bg-white p-1">
      <Image src={src} alt="" width={160} height={64} className="size-full object-contain" />
    </span>
  )
}
