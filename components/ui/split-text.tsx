/**
 * Teks muncul per huruf atau kata. `typed` memberi efek mengetik dengan kursor.
 * Jeda dasar `delay`, antar-unit `step` (detik).
 */
export function SplitText({
  text,
  by = "char",
  delay = 0,
  step = 0.035,
  tag: Tag = "span",
  akhir,
  typed = false,
  bersambung = false,
  className,
}: {
  text: string
  by?: "char" | "word"
  delay?: number
  step?: number
  tag?: "span" | "p"
  akhir?: string
  typed?: boolean
  /** Masih ada teks sesudahnya, jadi kursor ketik tidak berkedip di akhir. */
  bersambung?: boolean
  className?: string
}) {
  const kata = text.trim().split(/\s+/)
  const baris = kata.map((k, n) => {
    const unit = (by === "word" ? [k] : [...k]).map((isi) => ({
      isi,
      utama: false,
    }))
    if (akhir && n === kata.length - 1) unit.push({ isi: akhir, utama: true })
    return unit
  })
  const total = baris.reduce((jumlah, unit) => jumlah + unit.length, 0)
  // Nomor urut unit pertama di tiap kata.
  const awal = baris.map((_, n) =>
    baris.slice(0, n).reduce((jumlah, unit) => jumlah + unit.length, 0),
  )

  return (
    <Tag
      className={className}
      style={{ "--delay": `${delay}s`, "--step": `${step}s` } as React.CSSProperties}
    >
      <span className="sr-only">
        {text}
        {akhir}
      </span>
      {baris.map((unit, n) => (
        <span key={n}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            {unit.map(({ isi, utama }, j) => {
              const i = awal[n] + j
              const kelas = [
                typed ? "type-unit" : "split-unit",
                typed && !bersambung && i === total - 1 ? "is-last" : "",
                utama ? "text-primary" : "",
              ]
              return (
                <span
                  key={j}
                  className={kelas.filter(Boolean).join(" ")}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {isi}
                </span>
              )
            })}
          </span>{" "}
        </span>
      ))}
    </Tag>
  )
}
