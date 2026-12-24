import { HomePage } from "@/components/pages/home-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  return getMetadata((await params).lang, "kontak")
}

// Beranda yang langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/contact">) {
  return <HomePage lang={getLocale((await params).lang, "en")} bagian="kontak" />
}
