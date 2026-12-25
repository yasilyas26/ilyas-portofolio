"use client"

import { useParams } from "next/navigation"
import { Galat } from "@/components/galat"
import { dictionaries, isLocale } from "@/content/site"

export default function ErrorPage({ retry }: { retry: () => void }) {
  const { lang } = useParams()
  const bahasa = isLocale(lang) ? lang : "id"
  const t = dictionaries[bahasa]

  return (
    <Galat lang={bahasa} kode="500" judul={t.galat} pesan={t.galatPesan}>
      <button
        type="button"
        onClick={retry}
        className="cursor-pointer rounded-full border px-6 py-3 text-sm font-bold transition-colors hover:bg-muted"
      >
        {t.cobaLagi}
      </button>
    </Galat>
  )
}
