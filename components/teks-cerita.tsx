/** Isi satu bagian cerita. Baris yang diawali "- " jadi daftar, sisanya paragraf. */
export function TeksCerita({ baris }: { baris: string[] }) {
  const butir = baris.filter((b) => b.startsWith("- "))
  return (
    <div className="max-w-prose space-y-4 leading-relaxed text-muted-foreground">
      {baris
        .filter((b) => !b.startsWith("- "))
        .map((b) => (
          <p key={b}>{b}</p>
        ))}
      {butir.length > 0 && (
        <ul className="list-disc space-y-3 pl-5 marker:text-primary">
          {butir.map((b) => (
            <li key={b}>{b.slice(2)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
