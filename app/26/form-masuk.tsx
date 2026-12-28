"use client"

import { useActionState, useState } from "react"
import { masuk } from "./actions"
import { kartu, kolom, tombol } from "./gaya"
import { useKonfirmasi } from "./konfirmasi"

export function FormMasuk() {
  // Disimpan di sini, karena React mengosongkan formulir setelah dikirim.
  const [email, setEmail] = useState("")
  const tanya = useKonfirmasi()
  const [, action, proses] = useActionState(async (_: null, form: FormData) => {
    // Jeda dulu, supaya animasinya sempat terlihat. Kalau berhasil, halamannya langsung berganti ke panel.
    await new Promise((ok) => setTimeout(ok, 900))
    const hasil = await masuk(null, form)
    // Tidak ditunggu, supaya tombolnya langsung bisa dipakai lagi.
    if (hasil) void tanya({ judul: "Gagal masuk", pesan: hasil.pesan, ya: "Coba lagi", tanpaBatal: true })
    return null
  }, null)

  return (
    <form action={action} className={`${kartu} blur-fade mx-auto mt-16 max-w-sm space-y-5 p-6 sm:p-8`}>
      <h1 className="text-3xl font-semibold tracking-tight">Masuk</h1>
      <label className="block text-sm">
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={kolom}
        />
      </label>
      <label className="block text-sm">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={kolom} />
      </label>
      <button disabled={proses} className={`${tombol} grid h-14 w-full place-items-center py-0 disabled:opacity-100`}>
        {proses ? (
          <span role="status" className="tiga-titik">
            <span className="sr-only">Memeriksa</span>
            <i />
            <i />
            <i />
          </span>
        ) : (
          "Masuk"
        )}
      </button>
    </form>
  )
}
