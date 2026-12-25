/** Segitiga peringatan yang menyembul dari map di halaman maintenance. Letaknya di globals.css (.rambu). */
export function Rambu() {
  return (
    <svg aria-hidden viewBox="0 0 220 196" className="rambu">
      <defs>
        <linearGradient id="rambu-kuning" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffcf4a" />
          <stop offset="1" stopColor="#f5a50b" />
        </linearGradient>
      </defs>
      <path d="M110 18 202 178H18Z" fill="url(#rambu-kuning)" stroke="url(#rambu-kuning)" strokeWidth="32" strokeLinejoin="round" />
      <path d="M98 58h24a4 4 0 0 1 4 4l-4 56a4 4 0 0 1-4 4h-16a4 4 0 0 1-4-4l-4-56a4 4 0 0 1 4-4Z" fill="#fff" />
      <rect x="97" y="134" width="26" height="24" rx="5" fill="#fff" />
    </svg>
  )
}
