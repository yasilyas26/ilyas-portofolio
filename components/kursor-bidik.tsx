"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Crosshair from "@/components/ui/crosshair"

const MOUSE = "(hover: hover) and (pointer: fine)"

function pantauMouse(ubah: () => void) {
  const m = matchMedia(MOUSE)
  m.addEventListener("change", ubah)
  return () => m.removeEventListener("change", ubah)
}

function pantauTema(ubah: () => void) {
  const p = new MutationObserver(ubah)
  p.observe(document.documentElement, { attributeFilter: ["class"] })
  return () => p.disconnect()
}

/**
 * Kursor bidik di halaman UI/UX: garis silang di belakang isi halaman, dengan siku yang mengunci tautan dan tombol.
 * Warnanya ikut tema.
 * Di layar sentuh tidak dipasang, dan di kolom isian atau dialog kembali ke kursor biasa.
 */
export function KursorBidik() {
  const mouse = useSyncExternalStore(pantauMouse, () => matchMedia(MOUSE).matches, () => false)
  const warna = useSyncExternalStore(
    pantauTema,
    () => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
    () => "#6d28d9",
  )
  const [biasa, setBiasa] = useState(false)

  useEffect(() => {
    const periksa = (e: PointerEvent) =>
      setBiasa(e.target instanceof Element && !!e.target.closest("input, textarea, select, dialog"))
    addEventListener("pointerover", periksa, { passive: true })
    return () => removeEventListener("pointerover", periksa)
  }, [])

  if (!mouse) return null
  return (
    <Crosshair
      color={warna}
      smoothing={0.1}
      gap={10}
      targetSelector="a, button, summary"
      hideCursor={!biasa}
      className={biasa ? "opacity-0" : ""}
    />
  )
}
