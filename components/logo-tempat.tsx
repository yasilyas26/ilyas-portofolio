import Image from "next/image"

/** Logo perusahaan di kotak putih, supaya yang hitam tetap terbaca di tema gelap. Yang lebar boleh melebar. */
export function LogoTempat({ src }: { src: string }) {
  return (
    <span className="grid h-9 min-w-9 shrink-0 place-items-center rounded-lg bg-white p-1">
      <Image src={src} alt="" width={160} height={64} className="h-7 w-auto object-contain" />
    </span>
  )
}
