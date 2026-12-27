"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/** Muncul dengan blur saat masuk layar. Gayanya ada di globals.css ([data-reveal]). */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className,
  children,
}: {
  as?: "div" | "li"
  delay?: number
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null)
  const [terlihat, setTerlihat] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setTerlihat(true)
        io.disconnect()
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <Tag
      ref={ref}
      data-reveal
      className={cn(className, terlihat && "is-visible")}
      style={{ "--delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </Tag>
  )
}
