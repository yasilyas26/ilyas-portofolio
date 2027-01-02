import "server-only"
import { cacheLife } from "next/cache"
import { ZONA_WAKTU } from "@/lib/waktu"

/** Tahun berjalan untuk hak cipta di footer. */
export async function tahun() {
  "use cache"
  cacheLife("hours")
  return new Intl.DateTimeFormat("en", { year: "numeric", timeZone: ZONA_WAKTU }).format(new Date())
}
