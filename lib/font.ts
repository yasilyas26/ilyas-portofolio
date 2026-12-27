import { Cormorant_Garamond, DM_Sans, Geist_Mono, Inter, Manrope, Outfit, Plus_Jakarta_Sans } from "next/font/google"
import localFont from "next/font/local"

/** Satoshi dari Fontshare. Font bawaan situs, dan font panel /26. */
export const satoshi = localFont({
  src: "../assets/fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})
/** Serif miring, bawaan untuk nama di hero. */
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  style: "italic",
  weight: "500",
})

// Tidak di-preload: browser hanya mengunduh yang sedang dipakai.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], preload: false })
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false })
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], preload: false })
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], preload: false })
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], preload: false })

/** Kelas untuk <html>, supaya semua font di content/font.ts bisa dipakai. */
export const kelasFont = [satoshi, geistMono, cormorant, jakarta, inter, manrope, dmSans, outfit].map((f) => f.variable).join(" ")
