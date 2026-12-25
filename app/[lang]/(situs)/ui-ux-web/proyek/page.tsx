import { DaftarProyekPage } from "@/components/pages/daftar-proyek-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/ui-ux-web/proyek">) {
  return getMetadata((await params).lang, "proyek")
}

export default async function Page({ params }: PageProps<"/[lang]/ui-ux-web/proyek">) {
  return <DaftarProyekPage lang={getLocale((await params).lang, "id")} />
}
