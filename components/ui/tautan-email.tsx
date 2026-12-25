/**
 * Tautan email. Dengan mouse membuka Gmail di tab baru, karena banyak laptop tidak punya aplikasi
 * email. Di layar sentuh membuka aplikasi emailnya. Hanya satu yang tampil.
 */
export function TautanEmail({
  email,
  className,
  children,
  ...lain
}: {
  email: string
  className: string
  children: React.ReactNode
  "aria-label"?: string
}) {
  return (
    <>
      <a
        {...lain}
        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${className} pointer-coarse:hidden`}
      >
        {children}
      </a>
      <a {...lain} href={`mailto:${email}`} className={`${className} not-pointer-coarse:hidden`}>
        {children}
      </a>
    </>
  )
}
