/** Layar pemuatan: inisial dan bar. Gerak barnya di globals.css (.bar-muat). */
export function BarMuat() {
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
