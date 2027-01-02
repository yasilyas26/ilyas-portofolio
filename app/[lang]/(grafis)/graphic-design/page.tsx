import { GrafisPage, metadataGrafis } from "@/components/pages/graphic-design-page"
import { getLocale } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/graphic-design">) {
  return metadataGrafis((await params).lang)
}

export default async function Page({ params }: PageProps<"/[lang]/graphic-design">) {
  return <GrafisPage lang={getLocale((await params).lang)} />
}
