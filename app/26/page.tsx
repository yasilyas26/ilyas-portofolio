import { Suspense } from "react"
import { adminSiap, sudahMasuk } from "@/lib/admin"
import { bacaIsi } from "@/lib/isi"
import { bacaProyek } from "@/lib/proyek"
import { bisaMenyimpan } from "@/lib/simpanan"
import { FormMasuk } from "./form-masuk"
import { Panel } from "./panel"

async function Isi() {
  const masuk = await sudahMasuk()
  if (!adminSiap())
    return (
      <p className="text-muted-foreground">
        Akun admin belum diatur. Jalankan{" "}
        <code className="font-mono text-foreground">npm run admin:setup</code> di
        terminal, lalu nyalakan ulang server.
      </p>
    )
  if (!masuk) return <FormMasuk />
  const [proyek, isi] = await Promise.all([bacaProyek(), bacaIsi()])
  return <Panel proyek={proyek} isi={isi} siapSimpan={bisaMenyimpan()} />
}

export default function Page() {
  return (
    <Suspense>
      <Isi />
    </Suspense>
  )
}
