/** Beranda memakai bar, bukan kerangka seperti halaman proyek. Gerak barnya di globals.css. */
export default function Loading() {
  return (
    <div aria-hidden className="flex min-h-dvh flex-col items-center justify-center gap-8">
      <p className="text-7xl leading-none font-bold tracking-tighter">
        I<span className="text-primary">.</span>
      </p>
      <div className="h-1 w-44 overflow-hidden rounded-full bg-border">
        <div className="bar-muat h-full rounded-full bg-primary" />
      </div>
    </div>
  )
}
