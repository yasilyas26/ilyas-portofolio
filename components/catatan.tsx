"use client"

import { Send } from "lucide-react"
import { useState } from "react"

/** Kertas catatan di bagian Kontak. Isinya dibuka di Gmail, atau di aplikasi email kalau layarnya sentuh. */
export function Catatan({ email, judul, subjek, contoh, kirim }: { email: string; judul: string; subjek: string; contoh: string; kirim: string }) {
  const [isi, setIsi] = useState("")

  return (
    <form
      className="catatan flex min-h-96 flex-col gap-6 p-6 text-left text-[#17141f] sm:p-8"
      onSubmit={(e) => {
        e.preventDefault()
        const [su, body] = [subjek, isi.trim()].map(encodeURIComponent)
        if (matchMedia("(pointer: coarse)").matches) location.href = `mailto:${email}?subject=${su}&body=${body}`
        else
          window.open(
            `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${su}&body=${body}`,
            "_blank",
            "noopener,noreferrer",
          )
      }}
    >
      <h3 className="text-3xl leading-none font-bold tracking-tight">{judul}</h3>
      <textarea
        required
        rows={4}
        maxLength={1000}
        value={isi}
        onChange={(e) => setIsi(e.target.value)}
        placeholder={contoh}
        aria-label={contoh}
        className="block w-full flex-1 resize-none bg-transparent text-lg font-medium outline-none placeholder:text-[#17141f]/70"
      />
      <button
        type="submit"
        className="flex min-h-12 w-fit cursor-pointer items-center gap-2 rounded-full bg-[#17141f] px-6 font-semibold text-white transition-opacity hover:opacity-85"
      >
        {kirim}
        <Send aria-hidden className="size-4" />
      </button>
    </form>
  )
}
