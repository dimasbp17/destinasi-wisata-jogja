import alamJson from './alam.json'
import candiJson from './candi.json'
import museumJson from './museum.json'
import pantaiJson from './pantai.json'
import umumJson from './umum.json'

export type Sumber = { judul: string; url: string; tahun?: number | string | null }

export type Foto = {
  file: string
  judul: string
  pembuat: string
  lisensi: string
  url: string
  lebar: number
  tinggi: number
}

export type LevelMobil = 'bisa' | 'hati' | 'tidak' | 'belum'

export type Kategori = 'pantai' | 'candi' | 'alam' | 'museum'

export type Destinasi = {
  kategori: Kategori
  urutan: number
  slug: string
  pendek: string
  nama: string
  /** Kapanewon untuk pantai, kabupaten untuk yang lain. */
  wilayah: string
  alamat: string
  km: number
  menit: number
  retribusi: string
  lat: number
  lon: number
  /** Posisi di peta SVG, sama dengan satuan pada `jalur`. */
  x: number
  y: number
  jalur: string
  rute: string
  maps: string
  fotoMaps: string
  deskripsi: string
  kelebihan: string[]
  kekurangan: string[]
  aktivitas: string[]
  fasilitas: string[]
  tiket: string | null
  parkir: string | null
  jam: string | null
  akses: string | null
  kabar: string | null
  keamanan: string
  tips: string[]
  mobil: {
    level: LevelMobil
    status: string
    jalan: string | null
    parkiran: string | null
    jalanKaki: string | null
    singkat: string | null
    saran: string | null
  }
  keluarga: number | null
  /** Corak agama untuk candi, jenis tempat untuk alam dan museum. */
  jenis?: string | null
  abad?: string | null
  ramah?: string | null
  /** Terisi bila sedang ditutup untuk umum. */
  tutup?: string | null
  /** Bahaya atau gangguan yang perlu dicek sebelum berangkat. */
  peringatan?: string | null
  foto: Foto[]
  sumber: Sumber[]
}

export type Umum = {
  retribusi: string
  nontunai: string
  parkir_pungli: string
  gelombang: string
  jjls_rute: string
  sumber: Sumber[]
}

export const daftarPantai = pantaiJson.map(({ kapanewon, ...p }) => ({
  ...p,
  kategori: 'pantai',
  wilayah: kapanewon,
})) as Destinasi[]
export const daftarCandi = candiJson.map(({ corak, ...c }) => ({ ...c, jenis: corak, kategori: 'candi' })) as Destinasi[]
export const daftarAlam = alamJson.map((a) => ({ ...a, kategori: 'alam' })) as Destinasi[]
export const daftarMuseum = museumJson.map((m) => ({ ...m, kategori: 'museum' })) as Destinasi[]
export const semuaDestinasi = [...daftarPantai, ...daftarCandi, ...daftarAlam, ...daftarMuseum].sort((a, b) => a.km - b.km)
export const umum = umumJson as Umum

export const perKategori: Record<Kategori, Destinasi[]> = {
  pantai: daftarPantai,
  candi: daftarCandi,
  alam: daftarAlam,
  museum: daftarMuseum,
}
export const namaKategori: Record<Kategori, string> = { pantai: 'Pantai', candi: 'Candi', alam: 'Alam', museum: 'Museum' }
/** Dipakai di tengah kalimat. */
export const sebutan: Record<Kategori, string> = {
  pantai: 'pantai',
  candi: 'candi',
  alam: 'wisata alam',
  museum: 'museum',
}

export const cariDestinasi = (kategori: Kategori, slug: string | undefined) =>
  perKategori[kategori].find((d) => d.slug === slug)
export const cariPantai = (slug: string | undefined) => cariDestinasi('pantai', slug)

export const tautan = (d: Destinasi) => `/${d.kategori}/${d.slug}`

/** Destinasi lain dengan jarak garis lurus terpendek dari `d`. */
export function terdekatDari(d: Destinasi, jumlah: number) {
  const jarak = (l: Destinasi) => Math.hypot(l.lat - d.lat, l.lon - d.lon)
  return semuaDestinasi
    .filter((l) => l !== d)
    .sort((a, b) => jarak(a) - jarak(b))
    .slice(0, jumlah)
}

export const formatKm = (km: number) => `${km.toLocaleString('id-ID', { minimumFractionDigits: 1 })} km`

export const urlFoto = (file: string, kecil = false) => `./foto/${file}${kecil ? '-kecil' : ''}.webp`
