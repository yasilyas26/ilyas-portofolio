import { ProyekDaftar } from "@/components/proyek-daftar"
import { dictionaries, type Locale } from "@/content/site"
import { getLogo } from "@/lib/logo-khusus"
import { getProyek } from "@/lib/proyek"

export async function DaftarProyekPage({ lang }: { lang: Locale }) {
  const daftar = await getProyek()

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-semibold tracking-tighter sm:text-5xl">
        {dictionaries[lang].semuaProyek}
      </h1>
      <ProyekDaftar
        daftar={daftar}
        logo={await getLogo(daftar.flatMap((p) => p.teknologi))}
        lang={lang}
      />
    </div>
  )
}
