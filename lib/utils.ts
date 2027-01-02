import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/** Atribut untuk tautan yang dibuka di tab baru. */
export const LUAR = { target: "_blank", rel: "noopener noreferrer" }

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
