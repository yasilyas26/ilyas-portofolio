import { HomePage } from "@/components/pages/ui-ux-web-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/ui-ux-web/contact">) {
  return getMetadata((await params).lang, "kontak")
}

// Beranda yang langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/ui-ux-web/contact">) {
  return <HomePage lang={getLocale((await params).lang, "en")} bagian="kontak" />
}
