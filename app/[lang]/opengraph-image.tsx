import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { isiBawaan } from "@/content/isi"
import { getIsi } from "@/lib/isi"
import { getLocale } from "@/lib/page"

export const alt = isiBawaan.beranda.nama
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const TIPIS = "#9d9a90"
const AKSEN = "#a78bfa"

/** Gambar pratinjau saat tautan situs dibagikan. */
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const lang = getLocale((await params).lang)
  const { nama, judul } = (await getIsi()).beranda
  const foto = await readFile(join(process.cwd(), "assets/ilyas-og.png"), "base64")

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          background: "#0c0c0b",
          color: "#eeece6",
          padding: 64,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={`data:image/png;base64,${foto}`}
          height={580}
          style={{ position: "absolute", right: 0, bottom: 0 }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, color: TIPIS, marginBottom: 20 }}>{nama}</div>
          {judul.map(({ awal, utama }, i) => (
            <div key={i} style={{ display: "flex", gap: 14, fontSize: 54, lineHeight: 1.15 }}>
              {awal[lang] && <span style={{ color: TIPIS }}>{awal[lang]}</span>}
              <span style={{ color: i === judul.length - 1 ? AKSEN : "#eeece6" }}>{utama[lang]}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
