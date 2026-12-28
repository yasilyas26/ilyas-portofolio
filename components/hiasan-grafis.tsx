import { cn } from "@/lib/utils"

/** Judul di dalam kotak seleksi, seperti teks yang sedang dipilih di aplikasi desain. */
export function Seleksi({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <h2 className={cn("seleksi", className)}>
      {children}
      <i />
      <i />
      <i />
      <i />
    </h2>
  )
}
