import { GrafisPage, metadataGrafis } from "@/components/pages/graphic-design-page"
import { getLocale } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/graphic-design/experience">) {
  return metadataGrafis((await params).lang, "pengalaman")
}

// Halaman yang sama, langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/graphic-design/experience">) {
  return <GrafisPage lang={getLocale((await params).lang, "en")} bagian="pengalaman" />
}
