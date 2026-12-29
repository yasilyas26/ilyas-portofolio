"use client"

import { LoaderCircle, Play, Volume2, VolumeX, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Keterangan } from "@/components/gambar-besar"
import { cn } from "@/lib/utils"

/**
 * Kartu video. File dari situs ini berjalan sendiri tanpa suara selama terlihat, suaranya dinyalakan lewat
 * ikon di kanan atas, dan kliknya membuka ukuran besar. Tautan lain (misalnya Drive) terbuka di tab baru.
 * Kalau gerakan dikurangi atau mode hemat data menyala, kartunya diam sampai diklik.
 */
export function PutarVideo({
  video,
  sampul,
  judul,
  ket,
  teks,
  className,
  tabIndex,
  children,
}: {
  video: string
  sampul: string
  judul: string
  /** Kalau diisi, nama dan keterangannya tampil di bawah video yang dibuka besar. */
  ket?: string
  teks: { putar: string; tutup: string; suaraNyala: string; suaraMati: string }
  className?: string
  tabIndex?: number
  children: React.ReactNode
}) {
  const kartu = useRef<HTMLVideoElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [jalan, setJalan] = useState(false)
  /** Sudah diminta berjalan, tapi datanya belum cukup. */
  const [muat, setMuat] = useState(false)
  const [senyap, setSenyap] = useState(true)
  const [sampulBesar, setSampulBesar] = useState({ rasio: 1, gambar: "" })
  /** Titik mulai di dialog (detik). Kosong selama dialognya tertutup. */
  const [buka, setBuka] = useState<number | null>(null)
  const label = `${teks.putar}: ${judul}`

  // Hanya berjalan selama terlihat. Halaman yang ditinggalkan tetap disimpan Next, jadi dihentikan sendiri.
  useEffect(() => {
    const el = kartu.current
    if (!el || buka !== null) return
    const hemat = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
    if (hemat || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const pengamat = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.35 })
    pengamat.observe(el)
    return () => {
      pengamat.disconnect()
      el.pause()
    }
  }, [buka])

  useEffect(() => {
    const el = dialog.current
    return () => el?.close()
  }, [])

  const tombolPutar = (
    <span aria-hidden className="absolute inset-0 grid place-items-center">
      <span className="grid size-16 place-items-center rounded-full bg-[#f4f2ed] text-[#17141f] shadow-lg transition-transform duration-300 group-hover:scale-115 motion-reduce:transition-none">
        {muat ? <LoaderCircle className="size-7 animate-spin" /> : <Play className="ml-1 size-6 fill-current" />}
      </span>
    </span>
  )

  if (!video.startsWith("/"))
    return (
      <a href={video} target="_blank" rel="noopener noreferrer" aria-label={label} tabIndex={tabIndex} draggable={false} className={cn("group block", className)}>
        {children}
        {tombolPutar}
      </a>
    )

  const gantiSuara = () => {
    const el = kartu.current
    if (!el) return
    const nyala = el.muted
    // Suaranya satu per satu, supaya tidak bertumpuk.
    if (nyala) for (const v of document.querySelectorAll<HTMLVideoElement>("video[data-kartu]")) v.muted = true
    el.muted = !nyala
    if (nyala) el.play().catch(() => {})
  }
  const Ikon = senyap ? VolumeX : Volume2

  return (
    <>
      <div className={cn("group", className)}>
        {children}
        <video
          ref={kartu}
          data-kartu=""
          src={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlay={() => setMuat(true)}
          onWaiting={() => setMuat(true)}
          onError={() => setMuat(false)}
          onPlaying={(e) => {
            setMuat(false)
            e.currentTarget.dataset.mulai = ""
            setJalan(true)
          }}
          onPause={() => {
            setMuat(false)
            setJalan(false)
          }}
          onVolumeChange={(e) => setSenyap(e.currentTarget.muted)}
          // Sebelum pernah berjalan, yang terlihat sampulnya.
          className={"absolute inset-0 size-full object-cover not-data-mulai:opacity-0"}
        />
        <button
          type="button"
          aria-haspopup="dialog"
          tabIndex={tabIndex}
          aria-label={label}
          onClick={(e) => {
            // Sampul di kartunya sudah dimuat, jadi ukuran dan gambarnya dipakai selama video besarnya menyusul.
            const img = e.currentTarget.parentElement?.querySelector("img")
            if (img?.naturalWidth) setSampulBesar({ rasio: img.naturalWidth / img.naturalHeight, gambar: img.currentSrc })
            setBuka(kartu.current?.currentTime ?? 0)
            dialog.current?.showModal()
          }}
          className="absolute inset-0 cursor-pointer"
        >
          {(muat || !jalan) && tombolPutar}
        </button>
        <button
          type="button"
          tabIndex={tabIndex}
          aria-label={`${senyap ? teks.suaraNyala : teks.suaraMati}: ${judul}`}
          onClick={gantiSuara}
          className="absolute top-1.5 right-1.5 grid size-9 cursor-pointer place-items-center rounded-full bg-[#17141f] text-white transition-transform hover:scale-110 motion-reduce:transition-none sm:top-3 sm:right-3 sm:size-10"
        >
          <Ikon aria-hidden className="size-4.5" />
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label={judul}
        onClose={() => setBuka(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto overflow-hidden rounded-3xl bg-black text-white backdrop:bg-black/80 open:animate-[blur-fade_0.25s_ease-out]"
      >
        {buka !== null && <VideoBesar src={video} sampul={sampul} awal={sampulBesar} mulai={buka} senyap={senyap} />}
        {buka !== null && ket !== undefined && <Keterangan nama={judul} ket={ket} />}
        <button
          type="button"
          aria-label={teks.tutup}
          onClick={() => dialog.current?.close()}
          className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-black/65"
        >
          <X aria-hidden className="size-5" />
        </button>
      </dialog>
    </>
  )
}

/** Melanjutkan dari titik di kartunya, dan pasti berhenti saat dilepas walau belum selesai dimuat. */
function VideoBesar({
  src,
  sampul,
  awal,
  mulai,
  senyap,
}: {
  src: string
  sampul: string
  awal: { rasio: number; gambar: string }
  mulai: number
  senyap: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return
    el.muted = senyap
    el.currentTime = mulai
    el.play().catch(() => {})
    return () => el.pause()
  }, [mulai, senyap])

  return (
    <video
      ref={video}
      src={src}
      poster={sampul}
      controls
      loop
      playsInline
      onLoadedMetadata={() => setSiap(true)}
      // Sebelum ukurannya diketahui, video hanya kotak kecil 300x150.
      style={
        siap || !awal.gambar
          ? undefined
          : { width: `min((92dvh - 6rem) * ${awal.rasio}, 100vw - 2rem)`, aspectRatio: awal.rasio, background: `url("${awal.gambar}") center / cover` }
      }
      className="block h-auto max-h-[calc(92dvh-6rem)] w-auto max-w-[calc(100vw-2rem)]"
    />
  )
}
