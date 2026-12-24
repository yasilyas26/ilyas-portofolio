/** Daftar teknologi dengan logonya. Yang logonya tidak ada tampil sebagai teks saja. */
export function Teknologi({
  daftar,
  logo,
  className = "",
}: {
  daftar: string[]
  logo: Record<string, string>
  className?: string
}) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted-foreground ${className}`}>
      {daftar.map((nama) => (
        <li key={nama} className="flex items-center gap-2">
          {logo[nama] && (
            <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0 text-foreground">
              <path d={logo[nama]} />
            </svg>
          )}
          {nama}
        </li>
      ))}
    </ul>
  )
}
