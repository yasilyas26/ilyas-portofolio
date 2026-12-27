"use client"

import { useActionState } from "react"
import { masuk } from "./actions"
import { kartu, kolom, tombol } from "./gaya"

export function FormMasuk() {
  const [hasil, action, proses] = useActionState(masuk, null)

  return (
    <form action={action} className={`${kartu} blur-fade mx-auto mt-16 max-w-sm space-y-5 p-6 sm:p-8`}>
      <h1 className="text-3xl font-semibold tracking-tight">Masuk</h1>
      <label className="block text-sm">
        Email
        <input name="email" type="email" autoComplete="username" required className={kolom} />
      </label>
      <label className="block text-sm">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={kolom} />
      </label>
      {hasil && (
        <p role="alert" className="text-sm text-primary">
          {hasil.pesan}
        </p>
      )}
      <button disabled={proses} className={`${tombol} w-full`}>
        {proses ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  )
}
