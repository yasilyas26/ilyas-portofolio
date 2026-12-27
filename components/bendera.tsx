import type { Locale } from "@/content/site"

export function Bendera({ kode }: { kode: Locale }) {
  if (kode === "en") {
    return (
      <svg viewBox="0 0 60 60" className="size-5 shrink-0 rounded-full" role="img" aria-label="United Kingdom">
        <rect width="60" height="60" fill="#012169" />
        <path d="M0 0 60 60M60 0 0 60" stroke="#fff" strokeWidth="9" />
        <path d="M0 0 60 60M60 0 0 60" stroke="#c8102e" strokeWidth="4" />
        <path d="M30 0v60M0 30h60" stroke="#fff" strokeWidth="15" />
        <path d="M30 0v60M0 30h60" stroke="#c8102e" strokeWidth="9" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 24 24" className="size-5 shrink-0 rounded-full" role="img" aria-label="Indonesia">
      <rect width="24" height="12" fill="#e70011" />
      <rect y="12" width="24" height="12" fill="#fff" />
    </svg>
  )
}
