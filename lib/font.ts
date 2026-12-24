import localFont from "next/font/local"

/** Satoshi dari Fontshare. Dipakai untuk semua teks. */
export const satoshi = localFont({
  src: "../assets/fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
})
