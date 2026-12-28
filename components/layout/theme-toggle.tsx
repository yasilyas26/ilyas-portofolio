"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={label}
      className="grid size-9 md:pointer-coarse:size-11 place-items-center cursor-pointer rounded-full border bg-muted text-foreground transition-colors duration-300 hover:text-primary in-data-digulir:border-transparent in-data-digulir:bg-transparent"
    >
      <Sun className="hidden size-[1.125rem] dark:block" />
      <Moon className="size-[1.125rem] dark:hidden" />
    </button>
  )
}
