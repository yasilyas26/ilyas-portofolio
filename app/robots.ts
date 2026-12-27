import type { MetadataRoute } from "next"
import { SITUS } from "@/lib/situs"

// Halaman admin sengaja tidak disebut di sini, karena file ini bisa dibaca siapa saja.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITUS}/sitemap.xml` }
}
