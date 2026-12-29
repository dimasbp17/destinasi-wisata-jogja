import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build, defineConfig, loadEnv, type Plugin } from 'vite'
import type { Halaman } from './src/pracetak'

/** Berkas di `public` yang ikut disimpan sejak kunjungan pertama. */
const umum = ['ikon.svg', 'manifest.webmanifest']
/** Diambil saat dibutuhkan saja: Firebase besar dan hanya untuk yang masuk, huruf tambahan jarang terpakai. */
const nanti = /^firebase-|-(extra|latin-ext)-/
/** Sama dengan penanda di `src/data/akar.ts`. */
const penanda = '/__AKAR__/'

const aman = (teks: string) => teks.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * Membuat satu berkas HTML untuk tiap halaman, supaya mesin pencari dan pratinjau tautan bisa membacanya tanpa JavaScript.
 * `kerangka.html` adalah halaman kosong untuk service worker, dan `404.html` untuk alamat yang tidak ada.
 * `alamat` hanya dibutuhkan untuk isian yang wajib memakai alamat lengkap: canonical, foto pratinjau, dan `sitemap.xml`.
 */
async function cetakHalaman(dir: string, alamat: string | undefined) {
  const tujuan = resolve('node_modules/.pracetak')
  await build({
    configFile: false,
    logLevel: 'warn',
    plugins: [react()],
    build: { ssr: 'src/pracetak.tsx', outDir: tujuan, emptyOutDir: true, copyPublicDir: false, rollupOptions: { output: { entryFileNames: 'pracetak.mjs' } } },
  })
  const { halaman, pracetak } = (await import(`${pathToFileURL(join(tujuan, 'pracetak.mjs'))}?${Date.now()}`)) as {
    halaman: Halaman[]
    pracetak: (jalur: string) => string
  }

  const dasar = readFileSync(join(dir, 'index.html'), 'utf8').replaceAll('="./', `="${penanda}`)
  const susun = (judul: string, kepala: string[], isi: string) =>
    dasar
      .replace(/<title>.*?<\/title>/, () => [`<title>${aman(judul)}</title>`, ...kepala].join('\n    '))
      .replace('<div id="root"></div>', () => `<div id="root">${isi}</div>`)
  const tulis = (berkas: string, teks: string, akar: string) => {
    mkdirSync(join(dir, berkas, '..'), { recursive: true })
    writeFileSync(join(dir, berkas), teks.replaceAll(penanda, akar).replaceAll(`"${penanda.slice(0, -1)}"`, `"${akar}"`))
  }

  const url = (jalur: string) => alamat + (jalur && `${jalur}/`)
  for (const { jalur, judul, ket, foto, sembunyi } of halaman) {
    const isi = pracetak(jalur)
    // React menaruh judul dan pramuat foto di depan isi halaman. Judulnya sudah ditulis sendiri di sini.
    const [depan] = /^(<title>.*?<\/title>|<link [^>]*>|<meta [^>]*>)*/.exec(isi)!
    const lengkap = jalur ? `${judul} | Wisata Jogja` : judul
    const kepala = [
      `<meta name="description" content="${aman(ket)}" />`,
      `<meta property="og:title" content="${aman(judul)}" />`,
      `<meta property="og:description" content="${aman(ket)}" />`,
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="Wisata Jogja" />',
      '<meta property="og:locale" content="id_ID" />',
      ...(sembunyi ? ['<meta name="robots" content="noindex" />'] : []),
      ...(alamat
        ? [
            `<link rel="canonical" href="${url(jalur)}" />`,
            `<meta property="og:url" content="${url(jalur)}" />`,
            `<meta property="og:image" content="${alamat}${foto ? `foto/${foto}.webp` : 'ikon-512.png'}" />`,
            `<meta name="twitter:card" content="${foto ? 'summary_large_image' : 'summary'}" />`,
          ]
        : []),
      ...(depan.match(/<link [^>]*>/g) ?? []),
    ]
    tulis(jalur ? `${jalur}/index.html` : 'index.html', susun(lengkap, kepala, isi.slice(depan.length)), jalur ? '../'.repeat(jalur.split('/').length) : './')
  }

  tulis('404.html', susun('Wisata Jogja', ['<meta name="robots" content="noindex" />'], ''), alamat ? new URL(alamat).pathname : '/')
  writeFileSync(join(dir, 'kerangka.html'), susun('Wisata Jogja', [], ''))

  if (alamat) {
    const baris = halaman.filter((h) => !h.sembunyi).map((h) => `  <url><loc>${url(h.jalur)}</loc></url>`)
    writeFileSync(
      join(dir, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${baris.join('\n')}\n</urlset>\n`,
    )
    writeFileSync(join(dir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${alamat}sitemap.xml\n`)
  } else console.warn('ALAMAT_WEB belum diisi, jadi sitemap.xml, canonical, dan foto pratinjau tautan tidak dibuat.')
  return [...new Set(halaman.map((h) => h.jalur.split('/')[0]).filter(Boolean))]
}

/** Menulis `sw.js` berisi daftar berkas hasil build. Versinya berubah hanya kalau isinya berubah. */
function tulisPekerja(dir: string, rute: string[]) {
  const aset = readdirSync(join(dir, 'assets')).filter((b) => !nanti.test(b)).sort()
  const kode = readFileSync('src/pekerja/sw.js', 'utf8').replace('__RUTE__', JSON.stringify(rute))
  const inti = ['kerangka.html', ...umum]
  const versi = createHash('sha256').update(kode).update(aset.join())
  for (const b of inti) versi.update(readFileSync(join(dir, b)))
  const berkas = [...inti, ...aset.map((b) => `assets/${b}`)]
  writeFileSync(join(dir, 'sw.js'), kode.replace('__VERSI__', versi.digest('hex').slice(0, 12)).replace('__BERKAS__', JSON.stringify(berkas)))
}

function halamanStatis(alamat: string | undefined): Plugin {
  return {
    name: 'halaman-statis',
    apply: 'build',
    async writeBundle({ dir }) {
      tulisPekerja(dir!, await cetakHalaman(dir!, alamat))
    },
  }
}

/** Di `pnpm preview`, alamat tanpa garis miring di akhir dialihkan seperti di hosting. */
const alihkan: Plugin = {
  name: 'alihkan',
  configurePreviewServer({ config, middlewares }) {
    middlewares.use((minta, jawab, lanjut) => {
      const { pathname, search } = new URL(minta.url!, 'http://localhost')
      if (pathname.endsWith('/') || !existsSync(join(config.root, config.build.outDir, pathname, 'index.html'))) return lanjut()
      jawab.writeHead(302, { location: `${pathname}/${search}` }).end()
    })
  },
}

export default defineConfig(({ mode, isPreview }) => {
  const alamat = loadEnv(mode, process.cwd(), 'ALAMAT_').ALAMAT_WEB?.trim()
  return {
    base: './',
    // Di `pnpm preview`, alamat yang tidak ada dijawab 404 seperti di hosting.
    appType: isPreview ? 'mpa' : 'spa',
    // Semua data tempat ikut dalam satu berkas, jadi di atas batas bawaan 500 kB.
    build: { chunkSizeWarningLimit: 1500 },
    plugins: [react(), tailwindcss(), halamanStatis(alamat && new URL(alamat.replace(/\/*$/, '/')).href), alihkan],
  }
})
