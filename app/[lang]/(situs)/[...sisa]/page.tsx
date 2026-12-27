import { notFound } from "next/navigation"

// Alamat yang tidak cocok dengan halaman mana pun memakai not-found.tsx berbahasa.
export default function Page() {
  notFound()
}
