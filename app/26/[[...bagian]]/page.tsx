import { redirect } from "next/navigation"
import { Suspense } from "react"
import { ALAMAT, tabDari } from "../menu"

type Params = PageProps<"/26/[[...bagian]]">["params"]

/** Satu halaman untuk semua layar di menu.ts. */
async function PeriksaMenu({ params }: { params: Params }) {
  const alamat = ((await params).bagian ?? []).join("/")
  if (tabDari(alamat)) return null
  // Alamat tanpa nama layar membuka dashboardnya, dan alamat lama seperti /26/proyek tetap jalan.
  const lengkap = [`${alamat}/dashboard`, `ui-ux-web/${alamat}`].find((a) => Object.values(ALAMAT).includes(a))
  redirect(lengkap ? `/26/${lengkap}` : "/26")
}

// Panelnya ada di layout.tsx, supaya tidak dipasang ulang saat alamat menunya berganti.
export default function Page({ params }: { params: Params }) {
  return (
    <Suspense>
      <PeriksaMenu params={params} />
    </Suspense>
  )
}
