import { HomePage } from "@/components/pages/home-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]/ui-ux-web">) {
  return getMetadata((await params).lang)
}

export default async function Page({ params }: PageProps<"/[lang]/ui-ux-web">) {
  return <HomePage lang={getLocale((await params).lang)} />
}
