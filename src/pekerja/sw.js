// Service worker, supaya web tetap bisa dibuka tanpa sinyal.
// VERSI dan BERKAS diisi saat build oleh `vite.config.ts`. Tidak dipakai di server pengembangan.
const VERSI = '__VERSI__'
const BERKAS = __BERKAS__

// Diberi awalan nama web, karena satu domain bisa dipakai beberapa web.
const awalan = 'wisata-jogja-'
const cacheInti = `${awalan}inti-${VERSI}`
const cacheFoto = `${awalan}foto`
const maksFoto = 300
const akar = new URL('./', self.location).href

self.addEventListener('install', (e) => {
  // Halamannya diambil langsung dari server, supaya tidak tercampur dengan versi lama di cache browser.
  e.waitUntil(caches.open(cacheInti).then((c) => c.addAll(BERKAS.map((b) => new Request(b, b.startsWith('assets/') ? {} : { cache: 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((nama) => Promise.all(nama.filter((n) => n.startsWith(awalan) && n !== cacheInti && n !== cacheFoto).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

// Versi baru menunggu sampai pengguna menekan "Muat ulang", supaya halaman yang sedang dibuka tidak kehilangan berkasnya.
self.addEventListener('message', (e) => {
  if (e.data === 'pakai-versi-baru') self.skipWaiting()
})

/** Berkas inti dari simpanan, atau dari internet lalu disimpan. */
async function inti(permintaan, kunci = permintaan) {
  const c = await caches.open(cacheInti)
  const ada = await c.match(kunci, { ignoreVary: true })
  if (ada) return ada
  const r = await fetch(permintaan)
  if (r.ok) await c.put(kunci, r.clone()).catch(() => {})
  return r
}

let merapikan

/** Membuang foto yang paling lama tidak dilihat. Hanya satu yang berjalan, karena menggulir daftar memuat puluhan foto sekaligus. */
function rapikanFoto(c) {
  merapikan ??= (async () => {
    for (;;) {
      await new Promise((r) => setTimeout(r, 500))
      const semua = await c.keys()
      if (semua.length <= maksFoto) return
      for (const k of semua.slice(0, semua.length - maksFoto)) await c.delete(k)
    }
  })().finally(() => (merapikan = undefined))
  return merapikan
}

const kosong = () => new Response('<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"/>', { headers: { 'content-type': 'image/svg+xml' } })

/** Foto tampil dari simpanan, lalu diperbarui. Tanpa internet dan belum tersimpan, foto diganti gambar kosong. */
async function foto(e, jalur) {
  const c = await caches.open(cacheFoto)
  const ada = await c.match(e.request, { ignoreVary: true })
  const baru = fetch(e.request).then((r) => {
    // Menyimpan ulang memindahkan foto ke urutan terbaru.
    if (r.status === 200) e.waitUntil(c.put(e.request, r.clone()).then(() => rapikanFoto(c)).catch(() => {}))
    return r
  })
  if (ada) {
    e.waitUntil(baru.catch(() => {}))
    return ada
  }
  // Citra satelit dibiarkan gagal, karena `TanpaFoto` sudah punya ilustrasi penggantinya.
  return jalur.startsWith('foto/') ? baru.catch(kosong) : baru
}

self.addEventListener('fetch', (e) => {
  const { request } = e
  // Peta, rute, cuaca, dan Firebase tidak disentuh.
  if (request.method !== 'GET' || !request.url.startsWith(akar)) return
  const jalur = new URL(request.url).pathname.slice(new URL(akar).pathname.length)
  if (request.mode === 'navigate') {
    if (jalur === '' || jalur === 'index.html') e.respondWith(inti(request, akar))
  } else if (/^(foto|satelit)\//.test(jalur)) e.respondWith(foto(e, jalur))
  else if (jalur.startsWith('assets/') || BERKAS.includes(jalur)) e.respondWith(inti(request))
})
