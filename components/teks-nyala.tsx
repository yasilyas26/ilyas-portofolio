import { cn } from "@/lib/utils"

/** Teks yang menyala kata per kata mengikuti gulir. Gayanya di globals.css (.teks-nyala). */
export function TeksNyala({
  as: Tag = "p",
  teks,
  className,
  rakit = (kata) => kata,
}: {
  as?: "p" | "h2" | "h3"
  teks: string
  className?: string
  /** Mengganti kata tertentu, misalnya dengan gambar. */
  rakit?: (kata: string) => React.ReactNode
}) {
  const kata = teks.trim().split(/\s+/)

  return (
    <Tag className={cn("teks-nyala", className)} style={{ "--n": kata.length } as React.CSSProperties}>
      {kata.map((k, i) => (
        <span key={i} style={{ "--i": i } as React.CSSProperties}>
          {rakit(k)}{" "}
        </span>
      ))}
    </Tag>
  )
}
