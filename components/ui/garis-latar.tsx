/** Garis tegak di pinggir beranda, di luar kolom isi. Pola tiap garis diatur di globals.css (.garis-latar). */
export function GarisLatar() {
  return (
    <div aria-hidden className="garis-latar">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  )
}
