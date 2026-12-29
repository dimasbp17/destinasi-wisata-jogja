import type { Destinasi } from './index'

export type Titik = { lat: number; lon: number }
/** Jarak (km) dan waktu (menit) tiap tempat, dengan kunci dari `kunci()`. */
export type Tabel = Record<string, [km: number, menit: number]>
/** `garis` untuk peta OpenStreetMap, `jalur` versi ringkasnya untuk peta SVG. */
export type Rute = { garis: Titik[]; jalur: string; jalan: string }

const server = 'https://router.project-osrm.org'
/** Server demo OSRM menerima paling banyak 100 koordinat, termasuk titik berangkat. */
const maksimal = 99

export const kunci = (d: Destinasi) => `${d.kategori}/${d.slug}`

/** Mengubah koordinat menjadi posisi di peta SVG. */
export const keSvg = ({ lat, lon }: Titik) => ({ x: (lon - 110.25) * 1000, y: (-7.755 - lat) * 1000 })

/** Membaca teks seperti "-7.7829, 110.3671". Hasilnya `null` kalau bukan sepasang koordinat. */
export function bacaKoordinat(teks: string): Titik | null {
  if (/[^\d\s.,;()+-]/.test(teks)) return null
  const angka = teks.match(/-?\d+(?:[.,]\d+)?/g)?.map((a) => Number(a.replace(',', '.')))
  if (angka?.length !== 2) return null
  // Bujur Indonesia selalu di atas 90, jadi urutan yang terbalik bisa dikenali.
  const [lat, lon] = Math.abs(angka[0]) > 90 ? [angka[1], angka[0]] : angka
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? bulatkan({ lat, lon }) : null
}

/** Empat desimal, sekitar 11 m: cukup untuk rute tanpa menyimpan posisi yang terlalu persis. */
export const bulatkan = ({ lat, lon }: Titik): Titik => ({ lat: Number(lat.toFixed(4)), lon: Number(lon.toFixed(4)) })

async function minta(url: string) {
  let respons: Response
  try {
    respons = await fetch(server + url, { signal: AbortSignal.timeout(20000) })
  } catch {
    throw new Error('Layanan rute tidak bisa dihubungi. Cek internet, lalu coba lagi.')
  }
  const isi = await respons.json().catch(() => null)
  if (isi?.code === 'NoRoute' || isi?.code === 'NoSegment') throw new Error('Tidak ada rute mobil dari titik itu.')
  if (!respons.ok || isi?.code !== 'Ok') throw new Error('Layanan rute sedang sibuk. Coba lagi sebentar lagi.')
  return isi
}

export async function hitungTabel(dari: Titik, tujuan: Destinasi[]): Promise<Tabel> {
  const bagian: Destinasi[][] = []
  for (let i = 0; i < tujuan.length; i += maksimal) bagian.push(tujuan.slice(i, i + maksimal))
  const hasil = await Promise.all(
    bagian.map(async (daftar) => {
      const titik = [dari, ...daftar].map((t) => `${t.lon},${t.lat}`).join(';')
      const isi = await minta(`/table/v1/driving/${titik}?sources=0&annotations=distance,duration`)
      if (isi.sources[0].distance > 5000) throw new Error('Titik itu lebih dari 5 km dari jalan mobil. Periksa lagi koordinatnya.')
      return daftar.map((d, i): [string, [number, number]] => {
        const [meter, detik] = [isi.distances[0][i + 1], isi.durations[0][i + 1]]
        if (meter === null || detik === null) throw new Error('Tidak ada rute mobil dari titik itu ke semua tempat.')
        // Waktu dibulatkan ke 5 menit.
        return [kunci(d), [Math.round(meter / 100) / 10, Math.max(5, Math.round(detik / 300) * 5)]]
      })
    }),
  )
  return Object.fromEntries(hasil.flat())
}

/**
 * `kaki` berisi jarak (km) dan waktu (menit) tiap ruas untuk tiap hari, dari berangkat sampai pulang.
 * Tanpa titik berangkat, ruas pertama dan terakhirnya nol. `garis` dipisah per hari.
 */
export type Perjalanan = { kaki: [km: number, menit: number][][]; garis: Titik[][] }

const tempatKaki = 'jarak-rencana'

/** Jarak rencana yang terakhir dihitung, supaya jam tibanya tetap tampil tanpa internet. `id` berisi titik berangkat, jadi hanya disimpan di browser. */
export function simpanKaki(isi: { id: string; kaki: Perjalanan['kaki'] } | null) {
  try {
    if (isi) localStorage.setItem(tempatKaki, JSON.stringify(isi))
    else localStorage.removeItem(tempatKaki)
  } catch {}
}
export function bacaKaki(id: string): Perjalanan['kaki'] | undefined {
  try {
    const isi = JSON.parse(localStorage.getItem(tempatKaki) ?? 'null')
    return isi?.id === id && Array.isArray(isi.kaki) ? isi.kaki : undefined
  } catch {
    return undefined
  }
}

/** Rute satu hari. Kalau `mulai` kosong, yang dihitung hanya dari tempat pertama sampai terakhir. */
async function hitungHari(mulai: Titik | null, tempat: Titik[]): Promise<{ kaki: [number, number][]; garis: Titik[] }> {
  const titik = mulai ? [mulai, ...tempat, mulai] : tempat
  let kaki: [number, number][] = []
  let garis: Titik[] = []
  if (titik.length > 1) {
    const isi = await minta(`/route/v1/driving/${titik.map((t) => `${t.lon},${t.lat}`).join(';')}?overview=full&geometries=geojson`)
    kaki = isi.routes[0].legs.map((l: { distance: number; duration: number }) => [l.distance / 1000, l.duration / 60])
    garis = isi.routes[0].geometry.coordinates.map(([lon, lat]: [number, number]) => ({ lat, lon }))
  }
  return { kaki: mulai ? kaki : [[0, 0], ...kaki, [0, 0]], garis }
}

export async function hitungPerjalanan(mulai: Titik | null, hari: Titik[][]): Promise<Perjalanan> {
  const hasil = []
  // Satu per satu, supaya server gratisnya tidak terbebani.
  for (const h of hari) hasil.push(await hitungHari(mulai, h))
  return { kaki: hasil.map((h) => h.kaki), garis: hasil.map((h) => h.garis) }
}

/** Urutan kunjungan yang paling cepat, berupa indeks dari `tempat`. */
export async function urutkanPerjalanan(mulai: Titik, tempat: Titik[]): Promise<number[]> {
  const titik = [mulai, ...tempat].map((t) => `${t.lon},${t.lat}`).join(';')
  const isi = await minta(`/trip/v1/driving/${titik}?source=first&roundtrip=true&overview=false`)
  const posisi: number[] = isi.waypoints.slice(1).map((w: { waypoint_index: number }) => w.waypoint_index)
  return tempat.map((_, i) => i).sort((a, b) => posisi[a] - posisi[b])
}

export async function ambilRute(dari: Titik, ke: Titik): Promise<Rute> {
  const isi = await minta(
    `/route/v1/driving/${dari.lon},${dari.lat};${ke.lon},${ke.lat}?overview=full&geometries=geojson&steps=true`,
  )
  const rute = isi.routes[0]
  const garis: Titik[] = rute.geometry.coordinates.map(([lon, lat]: [number, number]) => ({ lat, lon }))
  const panjang = new Map<string, number>()
  for (const l of rute.legs[0].steps) if (l.name) panjang.set(l.name, (panjang.get(l.name) ?? 0) + l.distance)
  const utama = [...panjang].filter(([, m]) => m >= Math.min(1200, rute.distance / 10)).map(([nama]) => nama)
  const langkah = Math.ceil(garis.length / 150)
  return {
    garis: [dari, ...garis],
    jalur: [dari, ...garis.filter((_, i) => i % langkah === 0 || i === garis.length - 1)]
      .map(keSvg)
      .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' '),
    jalan: utama.length ? `Jalan utama yang dilalui: ${utama.join(', ')}.` : 'Nama jalannya tidak ada di data peta.',
  }
}
