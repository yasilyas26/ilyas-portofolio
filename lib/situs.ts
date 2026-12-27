/** Alamat situs. Isi SITE_URL kalau memakai domain sendiri; di Vercel terisi otomatis. */
export const SITUS =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
