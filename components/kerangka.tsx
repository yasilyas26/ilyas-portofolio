import { cn } from "@/lib/utils"

// Bentuk tiap halaman selama isinya dimuat. Kalau tata letak halaman berubah, ubah juga di sini.

function Balok({ className }: { className: string }) {
  return <div className={cn("kerangka rounded-lg", className)} />
}

function Bingkai({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden className="mx-auto w-full max-w-6xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
      {children}
    </div>
  )
}

/** Baris teks. Tinggi baris 26px, sama dengan teks biasa di halaman. */
function Teks({ lebar, className }: { lebar: string[]; className?: string }) {
  return (
    <div className={cn("space-y-2.5 py-1", className)}>
      {lebar.map((l, i) => (
        <Balok key={i} className={cn("h-4", l)} />
      ))}
    </div>
  )
}

/** Label kecil dan isinya, seperti "Peran: Web Developer" di panel proyek. */
function Info({ lebar }: { lebar: string }) {
  return (
    <div className="space-y-2">
      <Balok className="h-4 w-20" />
      <Balok className={cn("h-4", lebar)} />
    </div>
  )
}

export function KerangkaDaftar() {
  return (
    <Bingkai>
      <Balok className="h-10 w-60 sm:h-12 sm:w-76" />
      <div className="mt-8 flex gap-2">
        <Balok className="h-[2.375rem] w-20 rounded-full" />
        <Balok className="h-[2.375rem] w-20 rounded-full" />
        <Balok className="h-[2.375rem] w-18 rounded-full" />
      </div>
      <div className="mt-10 grid gap-4">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="grid overflow-hidden rounded-2xl border md:grid-cols-[44%_minmax(0,1fr)]"
          >
            <Balok className="aspect-[16/10] rounded-none md:aspect-auto" />
            <div>
              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <Balok className="size-11 md:size-9" />
                  <Balok className="h-7 w-32" />
                </div>
                <Teks lebar={["w-full", "w-full", "w-3/5"]} />
                <div className="flex flex-wrap gap-2">
                  {["w-20", "w-28", "w-24", "w-22"].map((l) => (
                    <Balok key={l} className={cn("h-[1.625rem] rounded-md", l)} />
                  ))}
                </div>
                <Teks lebar={["w-40", "w-64"]} className="space-y-2 max-md:hidden" />
              </div>
              <div className="flex items-center justify-between border-t px-5 py-3 sm:px-6">
                <Balok className="h-6 w-16 rounded-md" />
                <Balok className="h-4 w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Bingkai>
  )
}

export function KerangkaProyek() {
  return (
    <Bingkai>
      <Balok className="h-5 w-28" />
      <div className="mt-6 flex items-center gap-4">
        <Balok className="size-12 sm:size-14" />
        <Balok className="h-10 w-44 sm:h-12 sm:w-52" />
      </div>
      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <Balok className="aspect-[16/10] rounded-2xl" />
          <div className="mt-8 hidden border-t pt-8 lg:block">
            <Balok className="h-8 w-32" />
            <Teks lebar={["w-full", "w-full", "w-1/2"]} className="mt-4 max-w-prose" />
          </div>
        </div>
        <div className="space-y-6 self-start rounded-2xl border p-6">
          <Teks lebar={["w-full", "w-11/12", "w-full", "w-11/12", "w-4/5", "w-1/2"]} />
          <Balok className="h-11 rounded-full" />
          <div className="space-y-5 border-t pt-6">
            <Info lebar="w-14" />
            <Info lebar="w-44" />
            <Info lebar="w-52" />
            <Info lebar="w-60 max-w-full" />
          </div>
        </div>
      </div>
    </Bingkai>
  )
}
