import type { Destinasi } from './index'
import halteJson from './halte.json'

export type Kendaraan = 'mobil' | 'motor'
/** Gabungan akses mobil dan motor untuk lencana dan saringan. */
export type LevelAkses = 'bisa' | 'hati' | 'motor' | 'tidak' | 'belum'

/** Halte dan stasiun terdekat menurut OpenStreetMap. Jaraknya garis lurus dalam meter. */
type Henti = { halte?: [nama: string, meter: number, jalur: string[]]; stasiun?: [nama: string, meter: number] }
const henti = halteJson as unknown as Record<string, Henti>

/** Tempat yang akses motornya berbeda dari mobil, menurut sumber di datanya. Sisanya dianggap lewat jalan yang sama. */
const khususMotor: Record<string, { level: LevelAkses; teks: string }> = {
  'pantai/dawud': { level: 'motor', teks: 'Jalan terdekatnya berbatu dan hanya disebut untuk motor (2021). Sisanya jalan kaki.' },
  'pantai/watunene': { level: 'motor', teks: 'Bisa lewat jalan langsung yang berbatu, terjal, dan sempit (YogYES 2021).' },
  'pantai/sedahan': { level: 'motor', teks: 'Lebih disarankan daripada mobil karena ruas akhirnya berbatu dan sempit. Setelah itu jalan kaki.' },
  'pantai/timang': { level: 'tidak', teks: 'Berhenti di titik parkir seperti mobil, lalu lanjut naik jeep atau ojek setempat.' },
  'pantai/greweng': { level: 'hati', teks: 'Bisa lebih dekat daripada mobil, karena yang bisa mendekat hanya roda dua (2025).' },
  'pantai/srakung': { level: 'hati', teks: 'Lebih disarankan daripada mobil karena jalannya sempit dan berbatu.' },
  'pantai/ngrawah': { level: 'hati', teks: 'Lebih mudah daripada mobil, meski jalurnya sempit (GNFI 2025).' },
  'candi/asu': { level: 'belum', teks: 'iNews (2022) menulis tempat ini hanya bisa dicapai dengan motor atau jalan kaki.' },
}

const bus: Record<string, string> = {
  'pantai/parangtritis':
    'Bus KSPN dari Malioboro (depan BI) Rp12.000, berangkat pukul 07.30, 08.30, 09.30, 11.00, 13.00, dan 14.30. Bus terakhir pulang pukul 17.00 (Harian Jogja, 27 Desember 2026).',
  'pantai/drini':
    'Bus KSPN dari Malioboro (depan BI) Rp26.000, berangkat pukul 07.30, 08.30, dan 10.00. Pulangnya pukul 12.00, 14.30, dan 16.00 (Harian Jogja, 30 November 2026).',
  'pantai/baron':
    'Bus KSPN Malioboro–Drini lewat sini, berangkat dari Malioboro (depan BI) pukul 07.30, 08.30, dan 10.00 (Harian Jogja, 30 November 2026). Tanyakan tarif dan jam pulangnya ke petugas.',
  'rekreasi/obelix-sea-view':
    'Bus KSPN dari Malioboro (depan BI) Rp12.000, berangkat pukul 07.30, 08.30, 09.30, 11.00, 13.00, dan 14.30. Bus terakhir pulang pukul 17.00 (Harian Jogja, 30 November 2026).',
  'candi/borobudur': 'Pernah ada bus DAMRI dari Malioboro (2025). Jadwal dan tarif 2026 belum pasti, jadi cek ke DAMRI dulu.',
}
/** Bus yang masih perlu dipastikan, jadi tidak ikut saringan angkutan umum. */
const belumPasti = ['candi/borobudur']

const kunci = (d: Destinasi) => `${d.kategori}/${d.slug}`
const meter = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`)

export function levelAkses(d: Destinasi): LevelAkses {
  return khususMotor[kunci(d)]?.level ?? d.mobil.level
}

export function aksesMotor(d: Destinasi): string {
  const khusus = khususMotor[kunci(d)]
  if (khusus) return khusus.teks
  if (d.mobil.level === 'belum') return 'Belum jelas. Tanyakan dulu kondisi jalan dan parkirnya.'
  return d.mobil.level === 'bisa' ? 'Bisa, lewat jalan yang sama dengan mobil.' : 'Bisa lewat jalan yang sama dengan mobil, tetapi hati-hati.'
}

const sumber = {
  transJogja: { judul: 'Trans Jogja (Harian Jogja, 27 Desember 2026)', url: 'https://jogjapolitan.harianjogja.com/r-1283905/halte-dan-rute-trans-jogja-27-desember-2026-tarif-mulai-rp2700' },
  krl: { judul: 'KRL (Metro TV, 22 Desember 2026)', url: 'https://www.metrotvnews.com/read/bJEC1nyd-jadwal-krl-jogja-solo-selasa-22-desember-2026' },
  parangtritis: { judul: 'Bus KSPN (Harian Jogja, 27 Desember 2026)', url: 'https://jogjapolitan.harianjogja.com/r-1283958/jadwal-bus-kspn-malioboro-parangtritis-27-desember-tarif-rp12000' },
  drini: { judul: 'Bus KSPN (Harian Jogja, 30 November 2026)', url: 'https://jogjapolitan.harianjogja.com/r-1280803/cek-jadwal-bus-kspn-malioboro-ke-obelix-sea-view-dan-pantai-drini' },
}
const sumberBus: Record<string, (typeof sumber)['krl']> = {
  'pantai/parangtritis': sumber.parangtritis,
  'pantai/drini': sumber.drini,
  'pantai/baron': sumber.drini,
  'rekreasi/obelix-sea-view': sumber.drini,
}

/** `ringkas` hanya terisi kalau halte atau stasiunnya paling jauh 1 km, atau ada bus sampai ke tempatnya. */
export function angkutanUmum(d: Destinasi): { ringkas: string | null; teks: string; sumber: { judul: string; url: string }[] } {
  const k = kunci(d)
  const { halte, stasiun } = henti[k] ?? {}
  const teks = [
    bus[k],
    halte && `Trans Jogja: turun di Halte ${halte[0]}, sekitar ${meter(halte[1])} dari sini. Jalur ${halte[2].join(', ')} berhenti di sekitar sini. Tarifnya Rp2.700 nontunai atau Rp3.500 tunai, pukul 05.30–20.30.`,
    stasiun && `KRL Jogja–Solo: turun di Stasiun ${stasiun[0]}, sekitar ${meter(stasiun[1])} dari sini. Tarifnya Rp8.000.`,
  ].filter(Boolean)
  const ringkas =
    bus[k] && !belumPasti.includes(k)
      ? 'Ada bus dari Malioboro'
      : halte
        ? `Halte ± ${meter(halte[1])}`
        : stasiun && stasiun[1] <= 1000
          ? `Stasiun ± ${meter(stasiun[1])}`
          : null
  return {
    ringkas,
    sumber: [sumberBus[k], halte && sumber.transJogja, stasiun && sumber.krl].filter((x) => !!x),
    teks: teks.length
      ? teks.join(' ')
      : 'Tidak ditemukan halte atau stasiun di dekat sini. Kalau naik ojek atau taksi daring, pastikan dulu ada kendaraan untuk pulang.',
  }
}

export const labelAkses: Record<LevelAkses, string> = {
  bisa: 'Mobil dan motor bisa',
  hati: 'Mobil dan motor, hati-hati',
  motor: 'Motor bisa, mobil tidak',
  tidak: 'Kendaraan tidak sampai lokasi',
  belum: 'Akses belum jelas',
}

/** Pilihan saringan. `umum` untuk tempat yang bisa dicapai angkutan umum. */
export const opsiAkses = [
  { nilai: '', label: 'Semua akses' },
  { nilai: 'umum', label: 'Ada angkutan umum' },
  ...(Object.keys(labelAkses) as LevelAkses[]).map((l) => ({ nilai: l as string, label: labelAkses[l] })),
]
export const cocokAkses = (d: Destinasi, nilai: string) => !nilai || (nilai === 'umum' ? !!angkutanUmum(d).ringkas : levelAkses(d) === nilai)
