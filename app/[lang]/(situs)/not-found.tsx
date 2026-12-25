"use client"

import { useParams } from "next/navigation"
import { Galat } from "@/components/galat"
import { dictionaries, isLocale } from "@/content/site"

export default function NotFound() {
  const { lang } = useParams()
  const bahasa = isLocale(lang) ? lang : "id"
  const t = dictionaries[bahasa]

  return (
    <Galat lang={bahasa} kode="404" judul={t.tidakAda} pesan={t.tidakAdaPesan} />
  )
}
