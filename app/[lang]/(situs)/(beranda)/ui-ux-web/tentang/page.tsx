import { HomePage } from "@/components/pages/ui-ux-web-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/ui-ux-web/tentang">) {
  return getMetadata((await params).lang, "tentang")
}

// Beranda yang langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/ui-ux-web/tentang">) {
  return <HomePage lang={getLocale((await params).lang, "id")} bagian="tentang" />
}
