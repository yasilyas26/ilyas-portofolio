"use client"

/** Kartu dengan cahaya yang mengikuti kursor. Gayanya ada di globals.css. */
export function MagicCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="magic-card h-full"
      onPointerMove={(e) => {
        const el = e.currentTarget
        const kotak = el.getBoundingClientRect()
        el.style.setProperty("--mx", `${e.clientX - kotak.left}px`)
        el.style.setProperty("--my", `${e.clientY - kotak.top}px`)
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--mx")
        e.currentTarget.style.removeProperty("--my")
      }}
    >
      {children}
    </div>
  )
}
