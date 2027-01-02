import { GrafisPage, metadataGrafis } from "@/components/pages/graphic-design-page"
import { getLocale } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/graphic-design/contact">) {
  return metadataGrafis((await params).lang, "kontak")
}

// Halaman yang sama, langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/graphic-design/contact">) {
  return <GrafisPage lang={getLocale((await params).lang, "en")} bagian="kontak" />
}
