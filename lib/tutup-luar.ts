import { useEffect, type RefObject } from "react"

/** Tutup <details> saat ada klik di luarnya atau tombol Escape ditekan. */
export function useTutupLuar(menu: RefObject<HTMLDetailsElement | null>) {
  useEffect(() => {
    const klik = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node)) menu.current?.removeAttribute("open")
    }
    const tombol = (e: KeyboardEvent) => {
      if (e.key === "Escape") menu.current?.removeAttribute("open")
    }
    document.addEventListener("click", klik)
    document.addEventListener("keydown", tombol)
    return () => {
      document.removeEventListener("click", klik)
      document.removeEventListener("keydown", tombol)
    }
  }, [menu])
}
