import { HomePage } from "@/components/pages/home-page"
import { getLocale, getMetadata } from "@/lib/page"

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  return getMetadata((await params).lang)
}

export default async function Page({ params }: PageProps<"/[lang]">) {
  return <HomePage lang={getLocale((await params).lang)} />
}
