/** Muncul dengan blur lalu fokus. Jeda dalam detik. */
export function BlurFade({
  delay = 0,
  className = "",
  children,
}: {
  delay?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`blur-fade ${className}`}
      style={{ "--delay": `${delay}s` } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
