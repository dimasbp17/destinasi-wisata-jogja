import type { Titik } from './osrm'

type Sejam = { kode: number; suhu: number; hujan: number }
export type Harian = { tanggal: string; kode: number; min: number; maks: number; /** Peluang hujan dalam persen. */ hujan: number; /** Meter, hanya untuk pantai. */ ombak?: number }
/** `jam` berurutan sejak pukul 00.00 hari pertama, waktu Jakarta. */
export type Cuaca = { hari: Harian[]; jam: Sejam[] }
export type TitikCuaca = Titik & { laut: boolean }

export const hariPrakiraan = 16
const segar = 60 * 60 * 1000
const tersimpan = new Map<string, { waktu: number; isi: Promise<Cuaca> }>()
export const kunciCuaca = (t: Titik) => `${t.lat.toFixed(3)},${t.lon.toFixed(3)}`

async function minta(alamat: string, titik: Titik[], isi: string): Promise<any[]> {
  const p = `latitude=${titik.map((t) => t.lat.toFixed(3))}&longitude=${titik.map((t) => t.lon.toFixed(3))}&timezone=Asia%2FJakarta&${isi}`
  const r = await fetch(`https://${alamat}?${p}`, { signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error('Prakiraan cuaca sedang tidak bisa dimuat.')
  const d = await r.json()
  return Array.isArray(d) ? d : [d]
}

async function ambil(titik: TitikCuaca[]): Promise<Cuaca[]> {
  const pantai = titik.filter((t) => t.laut)
  const [darat, laut] = await Promise.all([
    minta(
      'api.open-meteo.com/v1/forecast',
      titik,
      `forecast_days=${hariPrakiraan}&daily=weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max&hourly=weather_code,temperature_2m,precipitation_probability`,
    ),
    // Tanpa data ombak pun cuacanya tetap ditampilkan.
    pantai.length ? minta('marine-api.open-meteo.com/v1/marine', pantai, 'forecast_days=7&daily=wave_height_max').catch(() => []) : [],
  ])
  return titik.map((t, n) => {
    const { daily: d, hourly: j } = darat[n]
    const ombak = t.laut ? laut[pantai.indexOf(t)]?.daily : undefined
    return {
      hari: d.time.map((tanggal: string, i: number) => ({
        tanggal,
        kode: d.weather_code[i],
        min: d.temperature_2m_min[i],
        maks: d.temperature_2m_max[i],
        hujan: d.precipitation_probability_max[i],
        ombak: ombak?.wave_height_max[ombak.time.indexOf(tanggal)] ?? undefined,
      })),
      jam: j.time.map((_: string, i: number) => ({ kode: j.weather_code[i], suhu: j.temperature_2m[i], hujan: j.precipitation_probability[i] })),
    }
  })
}

/** Prakiraan untuk beberapa titik dalam satu permintaan. Hasilnya dipakai ulang selama satu jam. */
export async function ambilCuaca(titik: TitikCuaca[]): Promise<Map<string, Cuaca>> {
  const perlu = titik.filter((t, i) => {
    const s = tersimpan.get(kunciCuaca(t))
    return (!s || Date.now() - s.waktu > segar) && titik.findIndex((x) => kunciCuaca(x) === kunciCuaca(t)) === i
  })
  if (perlu.length) {
    const semua = ambil(perlu)
    perlu.forEach((t, i) => {
      const isi = semua.then((s) => s[i])
      isi.catch(() => tersimpan.delete(kunciCuaca(t)))
      tersimpan.set(kunciCuaca(t), { waktu: Date.now(), isi })
    })
  }
  return new Map(await Promise.all(titik.map(async (t) => [kunciCuaca(t), await tersimpan.get(kunciCuaca(t))!.isi] as const)))
}

export type IkonCuaca = 'cerah' | 'berawan' | 'kabut' | 'hujan' | 'petir'

/** Kode cuaca WMO menjadi kata dan ikon. */
export function artiKode(kode: number): { label: string; ikon: IkonCuaca } {
  if (kode >= 95) return { label: 'Hujan petir', ikon: 'petir' }
  if (kode === 65 || kode === 82) return { label: 'Hujan lebat', ikon: 'hujan' }
  if (kode >= 61) return { label: 'Hujan', ikon: 'hujan' }
  if (kode >= 51) return { label: 'Gerimis', ikon: 'hujan' }
  if (kode >= 45) return { label: 'Kabut', ikon: 'kabut' }
  if (kode === 3) return { label: 'Berawan', ikon: 'berawan' }
  return kode ? { label: 'Cerah berawan', ikon: 'berawan' } : { label: 'Cerah', ikon: 'cerah' }
}

/** Kategori tinggi gelombang BMKG. */
export const kategoriOmbak = (m: number) =>
  m < 0.5 ? 'tenang' : m < 1.25 ? 'rendah' : m < 2.5 ? 'sedang' : m < 4 ? 'tinggi' : 'sangat tinggi'

/** Cuaca terburuk selama singgah. `tiba` dan `pergi` berupa menit sejak tengah malam. */
export function cuacaSinggah(c: Cuaca, tanggal: string, tiba: number, pergi: number) {
  const n = c.hari.findIndex((h) => h.tanggal === tanggal)
  if (n < 0) return null
  const jam = c.jam.slice(n * 24 + Math.floor(tiba / 60), n * 24 + Math.floor(Math.max(tiba, pergi - 1) / 60) + 1).filter((j) => j.kode !== null)
  if (!jam.length) return null
  return {
    kode: Math.max(...jam.map((j) => j.kode)),
    suhu: Math.max(...jam.map((j) => j.suhu)),
    hujan: Math.max(...jam.map((j) => j.hujan ?? 0)),
    ombak: c.hari[n].ombak,
  }
}
