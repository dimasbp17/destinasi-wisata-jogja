import type { Kendaraan } from './akses'

export type Biaya = { kendaraan: Kendaraan; orang: number; bbm: string; irit: number; parkir: number }

/** Harga per liter di DIY per 26 Desember 2026. */
export const bbm = [
  { id: 'pertalite', nama: 'Pertalite', harga: 10000 },
  { id: 'pertamax', nama: 'Pertamax', harga: 15950 },
  { id: 'biosolar', nama: 'Biosolar', harga: 6800 },
]
export const sumberBbm = {
  judul: 'Harian Jogja, 26 Desember 2026',
  url: 'https://ekbis.harianjogja.com/r-1283879/update-harga-bbm-hari-ini-pertamax-tetap-rp15950-per-liter',
}
/** Konsumsi BBM dan parkir hanya anggapan awal. Parkir memakai tarif resmi di kawasan wisata Bantul. */
export const bawaanKendaraan = { mobil: { irit: 12, parkir: 10000 }, motor: { irit: 45, parkir: 5000 } }
export const biayaBawaan: Biaya = { kendaraan: 'mobil', orang: 2, bbm: 'pertalite', irit: 12, parkir: 10000 }

export function rapikanBiaya(b: any): Biaya {
  const angka = (n: unknown, min: number, maks: number, bawaan: number) => (Number.isInteger(n) && (n as number) >= min && (n as number) <= maks ? (n as number) : bawaan)
  const kendaraan = b?.kendaraan === 'motor' ? 'motor' : 'mobil'
  return {
    kendaraan,
    orang: angka(b?.orang, 1, 60, biayaBawaan.orang),
    bbm: bbm.some((x) => x.id === b?.bbm) ? b.bbm : biayaBawaan.bbm,
    irit: angka(b?.irit, 1, 100, bawaanKendaraan[kendaraan].irit),
    parkir: angka(b?.parkir, 0, 200000, bawaanKendaraan[kendaraan].parkir),
  }
}

export type Harga = { min: number; maks: number; /** Harga terendah, bisa lebih mahal. */ mulai: boolean }

/** Membaca teks `retribusi` menjadi harga per orang. `null` kalau tidak pasti atau tidak dihitung per orang. */
export function bacaHarga(teks: string): Harga | null {
  // Harga per jip, wahana, paket, atau bungkus tidak bisa dikalikan jumlah orang.
  if (/\/[a-z]/.test(teks)) return null
  teks = teks.replace(/\(.*?\)/g, '') // Keterangan seperti "(min. 5 orang)" bukan harga.
  const kali = /ribu/.test(teks) ? 1000 : 1
  const angka = (teks.match(/\d[\d.]*(?:,\d+)?/g) ?? []).map((a) => Number(a.replaceAll('.', '').replace(',', '.')) * kali)
  if (/^Gratis/.test(teks)) angka.unshift(0)
  if (!angka.length) return null
  return { min: Math.min(...angka), maks: Math.max(...angka), mulai: /mulai/i.test(teks) }
}

/** Satu tiket untuk beberapa tempat, menurut keterangan `tiket` di data. Dalam sehari cukup dibayar sekali. */
const sekawasan = [
  ['parangtritis', 'depok', 'widuri', 'parangkusumo', 'tall-wolu', 'pandan-payung', 'cemoro-sewu'].map((s) => `pantai/${s}`),
  [
    ...['baron', 'kukup', 'buluk', 'mesra', 'sanglen', 'sepanjang', 'watu-kodok', 'lolang', 'drini', 'porok', 'watu-bolong'],
    ...['ngrumput', 'sarangan', 'krakal', 'slili', 'sadranan', 'indrayanti', 'somandeng', 'trenggole', 'watu-lawang', 'sundak', 'ngandong'],
  ].map((s) => `pantai/${s}`),
  ['pantai/pok-tunggal', 'pantai/seruni', 'pantai/watunene'],
  ['candi/prambanan', 'candi/lumbung', 'candi/bubrah', 'candi/sewu'],
]

export type Tiket = { kunci: string; harga: Harga | null; /** Kunci tempat yang tiketnya sudah mencakup tempat ini. */ ikut?: string }

/** Tiket tiap tempat untuk satu hari. */
export function tiketSehari(tempat: { kunci: string; retribusi: string }[]): Tiket[] {
  return tempat.map(({ kunci, retribusi }, i) => {
    const kawasan = sekawasan.find((k) => k.includes(kunci))
    const ikut = kawasan && tempat.slice(0, i).find((t) => kawasan.includes(t.kunci))?.kunci
    return ikut ? { kunci, harga: { min: 0, maks: 0, mulai: false }, ikut } : { kunci, harga: bacaHarga(retribusi) }
  })
}

/** Satu motor paling banyak dua orang. Untuk mobil dianggap satu mobil. */
export const jumlahKendaraan = (b: Biaya) => (b.kendaraan === 'motor' ? Math.ceil(b.orang / 2) : 1)

/** Total untuk semua orang. Tempat tanpa harga tidak ikut dijumlahkan. */
export function hitungBiaya(tiket: Tiket[], km: number, b: Biaya) {
  const jumlah = (f: (h: Harga) => number) => tiket.reduce((a, t) => a + (t.harga ? f(t.harga) : 0), 0) * b.orang
  const bensin = Math.round((((km * jumlahKendaraan(b)) / b.irit) * bbm.find((x) => x.id === b.bbm)!.harga) / 1000) * 1000
  const parkir = b.parkir * tiket.length * jumlahKendaraan(b)
  const [min, maks] = [jumlah((h) => h.min), jumlah((h) => h.maks)]
  return { tiket: [min, maks], bensin, parkir, total: [min + bensin + parkir, maks + bensin + parkir] }
}

export const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`
export const rentang = ([a, b]: number[]) => (a === b ? rupiah(a) : `${rupiah(a)}–${b.toLocaleString('id-ID')}`)
