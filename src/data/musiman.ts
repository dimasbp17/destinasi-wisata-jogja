/** Tanggal data terakhir dicek. Ubah setiap kali data diperbarui. */
const dicek = '2026-12-28'
export const teksDicek = '28 Desember 2026'

const hariIni = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

/** Data sudah lebih dari dua minggu, jadi status seperti Merapi dan longsor bisa sudah berubah. */
export const dataLama = Date.parse(hariIni) - Date.parse(dicek) > 14 * 86_400_000

/** `isi` selama belum lewat `tanggal`, sesudahnya `pengganti`. */
export const selama = <T, P = null>(tanggal: string, isi: T, pengganti: P = null as P) => (hariIni <= tanggal ? isi : pengganti)

const polaSampai = /\{sampai (\d{4}-\d\d-\d\d): ([^{}|]*?)(?: ?\| ([^{}]*))?\}/g
const polaStatus = /\{status: ([^{}]*)\}/g

const rapikan = (teks: string) =>
  teks
    .replace(polaSampai, (_, tanggal: string, isi: string, pengganti = '') => selama(tanggal, isi, pengganti))
    .replace(polaStatus, (_, isi: string) => (dataLama ? `${isi} (per ${teksDicek})` : isi))
    .replace(/ {2,}/g, ' ')
    .trim()

/**
 * Membaca tanda waktu di teks JSON:
 * - `{sampai 2027-01-05: teks | pengganti}`: `teks` tampil sampai tanggal itu, lalu diganti `pengganti` atau hilang.
 * - `{status: Merapi Siaga}`: diberi tanggal pengecekan kalau datanya sudah lama.
 *
 * Teks yang habis menjadi `null`, dan poin yang habis dikeluarkan dari daftarnya.
 */
export function bacaMusiman<T>(nilai: T): T {
  if (typeof nilai === 'string') return (nilai.includes('{') ? rapikan(nilai) || null : nilai) as T
  if (Array.isArray(nilai)) return nilai.map(bacaMusiman).filter((n) => n !== null) as T
  if (nilai && typeof nilai === 'object') return Object.fromEntries(Object.entries(nilai).map(([k, n]) => [k, bacaMusiman(n)])) as T
  return nilai
}
