import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Berkas di `public` yang ikut disimpan sejak kunjungan pertama. */
const umum = ['ikon.svg', 'manifest.webmanifest']
/** Diambil saat dibutuhkan saja: Firebase besar dan hanya untuk yang masuk, huruf tambahan jarang terpakai. */
const nanti = /^firebase-|-(extra|latin-ext)-/

/** Menulis `sw.js` berisi daftar berkas hasil build. Versinya berubah hanya kalau isinya berubah. */
function pekerja(): Plugin {
  return {
    name: 'pekerja',
    apply: 'build',
    writeBundle({ dir }) {
      const aset = readdirSync(join(dir!, 'assets')).filter((b) => !nanti.test(b)).sort()
      const kode = readFileSync('src/pekerja/sw.js', 'utf8')
      const versi = createHash('sha256').update(kode).update(aset.join())
      for (const b of ['index.html', ...umum]) versi.update(readFileSync(join(dir!, b)))
      const berkas = ['./', ...umum, ...aset.map((b) => `assets/${b}`)]
      const isi = kode.replace('__VERSI__', versi.digest('hex').slice(0, 12)).replace('__BERKAS__', JSON.stringify(berkas))
      writeFileSync(join(dir!, 'sw.js'), isi)
    },
  }
}

export default defineConfig({
  base: './',
  // Semua data tempat ikut dalam satu berkas, jadi di atas batas bawaan 500 kB.
  build: { chunkSizeWarningLimit: 1500 },
  plugins: [react(), tailwindcss(), pekerja()],
})
