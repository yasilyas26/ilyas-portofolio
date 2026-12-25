import { ProyekPage } from "@/components/pages/proyek-page"
import { getLocale } from "@/lib/page"
import { getMetadataProyek, getParamsProyek } from "@/lib/proyek"

// Tunggu isi halaman siap, supaya gambar kartu bisa membesar ke halaman ini.
export const instant = false

export const generateStaticParams = getParamsProyek

export async function generateMetadata({ params }: PageProps<"/[lang]/ui-ux-web/projects/[id]">) {
  const { lang, id } = await params
  return getMetadataProyek(lang, id)
}

export default async function Page({ params }: PageProps<"/[lang]/ui-ux-web/projects/[id]">) {
  const { lang, id } = await params
  return <ProyekPage lang={getLocale(lang, "en")} id={id} />
}
