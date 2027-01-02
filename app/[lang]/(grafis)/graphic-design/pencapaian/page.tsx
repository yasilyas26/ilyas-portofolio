import { GrafisPage, metadataGrafis } from "@/components/pages/graphic-design-page"
import { getLocale } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/graphic-design/pencapaian">) {
  return metadataGrafis((await params).lang, "pencapaian")
}

// Halaman yang sama, langsung digulir ke bagian ini.
export default async function Page({ params }: PageProps<"/[lang]/graphic-design/pencapaian">) {
  return <GrafisPage lang={getLocale((await params).lang, "id")} bagian="pencapaian" />
}
