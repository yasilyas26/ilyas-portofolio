// Mengatur email dan password untuk halaman admin. Hasilnya ditulis ke .env.local.
import { randomBytes, scryptSync } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { createInterface } from "node:readline"
import { Writable } from "node:stream"

let sembunyi = false
const layar = new Writable({
  write(isi, enc, selesai) {
    if (!sembunyi) process.stdout.write(isi, enc)
    selesai()
  },
})
const rl = createInterface({ input: process.stdin, output: layar, terminal: process.stdin.isTTY })
const baris = rl[Symbol.asyncIterator]()
const tanya = async (teks, rahasia = false) => {
  process.stdout.write(teks)
  sembunyi = rahasia
  const { value = "" } = await baris.next()
  sembunyi = false
  if (rahasia) process.stdout.write("\n")
  return value
}
const batal = (pesan) => {
  console.error(pesan)
  process.exit(1)
}

const email = (await tanya("Email: ")).trim()
if (!/^[^\s@"]+@[^\s@"]+$/.test(email)) batal("Email tidak valid.")
const password = await tanya("Password (minimal 12 karakter, tidak tampil saat diketik): ", true)
if (password.length < 12) batal("Password minimal 12 karakter.")
if ((await tanya("Ulangi password: ", true)) !== password) batal("Password tidak sama.")
rl.close()

const garam = randomBytes(16)
const nilai = {
  ADMIN_EMAIL: email,
  ADMIN_PASSWORD_HASH: `${garam.toString("hex")}:${scryptSync(password, garam, 64).toString("hex")}`,
  ADMIN_SESSION_SECRET: randomBytes(32).toString("hex"),
}

const FILE = ".env.local"
const lama = existsSync(FILE) ? readFileSync(FILE, "utf8").split(/\r?\n/) : []
const sisa = lama.filter((b) => b.trim() && !Object.keys(nilai).some((k) => b.startsWith(`${k}=`)))
writeFileSync(FILE, [...sisa, ...Object.entries(nilai).map(([k, v]) => `${k}=${v}`), ""].join("\n"))

console.log(`\nTersimpan di ${FILE}. Nyalakan ulang server, lalu buka /26.`)
console.log("Untuk Vercel, salin tiga baris ADMIN_ dari file itu ke Settings > Environment Variables.")
