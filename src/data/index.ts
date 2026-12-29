import alamJson from './alam.json'
import candiJson from './candi.json'
import kotaJson from './kota.json'
import museumJson from './museum.json'
import pantaiJson from './pantai.json'
import rekreasiJson from './rekreasi.json'
import kulinerJson from './kuliner.json'
import olehOlehJson from './oleh-oleh.json'
import umumJson from './umum.json'
import { akar } from './akar'
import { bacaMusiman } from './musiman'

export type Sumber = { judul: string; url: string; tahun?: number | string | null }

export type Foto = {
  file: string
  judul: string
  pembuat: string
  lisensi: string
  url: string
  lebar: number
  tinggi: number
  /** Foto menu atau barangnya saja, bukan dari tempat ini. Hanya untuk kuliner dan oleh-oleh, dan selalu diberi label. */
  contoh?: boolean
}

export type LevelMobil = 'bisa' | 'hati' | 'tidak' | 'belum'

export type Kategori = 'pantai' | 'candi' | 'alam' | 'museum' | 'kota' | 'rekreasi' | 'kuliner' | 'oleh-oleh'

export type Destinasi = {
  kategori: Kategori
  slug: string
  pendek: string
  nama: string
  /** Kabupaten atau kota. */
  wilayah: string
  /** Hanya terisi untuk pantai. */
  kapanewon?: string
  alamat: string
  /** Jarak dan waktu dari titik berangkat. Kosong selama pengguna belum mengisinya. */
  km?: number
  menit?: number
  /** Tiket per orang. Untuk kuliner, perkiraan harga makan per orang. Untuk oleh-oleh, harga barangnya. */
  retribusi: string
  lat: number
  lon: number
  /** Posisi di peta SVG. */
  x: number
  y: number
  /** Hal tentang jalannya yang berlaku dari mana pun berangkatnya. */
  catatanRute: string | null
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
  /** Corak agama untuk candi, jenis tempat untuk alam, museum, kota, rekreasi, kuliner, dan oleh-oleh. */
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
  retribusi_barat: string
  nontunai: string
  parkir_pungli: string
  gelombang: string
  gelombang_barat: string
  jjls_rute: string
  sumber: Sumber[]
}

export const daftarPantai = bacaMusiman(pantaiJson).map(({ kabupaten, ...p }) => ({
  ...p,
  kategori: 'pantai',
  wilayah: kabupaten,
})) as Destinasi[]
export const daftarCandi = bacaMusiman(candiJson).map(({ corak, ...c }) => ({ ...c, jenis: corak, kategori: 'candi' })) as Destinasi[]
export const daftarAlam = bacaMusiman(alamJson).map((a) => ({ ...a, kategori: 'alam' })) as Destinasi[]
export const daftarMuseum = bacaMusiman(museumJson).map((m) => ({ ...m, kategori: 'museum' })) as Destinasi[]
export const daftarKota = bacaMusiman(kotaJson).map((k) => ({ ...k, kategori: 'kota' })) as Destinasi[]
export const daftarRekreasi = bacaMusiman(rekreasiJson).map((r) => ({ ...r, kategori: 'rekreasi' })) as Destinasi[]
export const daftarKuliner = bacaMusiman(kulinerJson).map((k) => ({ ...k, kategori: 'kuliner' })) as Destinasi[]
export const daftarOlehOleh = bacaMusiman(olehOlehJson).map((o) => ({ ...o, kategori: 'oleh-oleh' })) as Destinasi[]
export const semuaDestinasi = [
  ...daftarPantai,
  ...daftarCandi,
  ...daftarAlam,
  ...daftarMuseum,
  ...daftarKota,
  ...daftarRekreasi,
  ...daftarKuliner,
  ...daftarOlehOleh,
].sort((a, b) => a.pendek.localeCompare(b.pendek, 'id'))
export const umum = bacaMusiman(umumJson) as Umum

/** Urut abjad dan tanpa jarak. Di komponen, pakai `useBerangkat()` supaya mengikuti titik berangkat. */
export const perKategori: Record<Kategori, Destinasi[]> = {
  pantai: daftarPantai,
  candi: daftarCandi,
  alam: daftarAlam,
  museum: daftarMuseum,
  kota: daftarKota,
  rekreasi: daftarRekreasi,
  kuliner: daftarKuliner,
  'oleh-oleh': daftarOlehOleh,
}
export const namaKategori: Record<Kategori, string> = {
  pantai: 'Pantai',
  candi: 'Candi',
  alam: 'Alam',
  museum: 'Museum',
  kota: 'Kota',
  rekreasi: 'Rekreasi',
  kuliner: 'Kuliner',
  'oleh-oleh': 'Oleh-oleh',
}
/** Dipakai di tengah kalimat. */
export const sebutan: Record<Kategori, string> = {
  pantai: 'pantai',
  candi: 'candi',
  alam: 'wisata alam',
  museum: 'museum',
  kota: 'wisata kota dan budaya',
  rekreasi: 'tempat rekreasi',
  kuliner: 'tempat makan',
  'oleh-oleh': 'tempat oleh-oleh',
}
/** Label untuk foto yang bukan dari tempatnya. */
export const labelContoh = (d: Destinasi) => (d.kategori === 'kuliner' ? 'Contoh menu' : 'Contoh produk')

export const tautan = (d: Destinasi) => `/${d.kategori}/${d.slug}`

/** Destinasi lain di `semua` dengan jarak garis lurus terpendek dari `d`. */
export function terdekatDari(d: Destinasi, semua: Destinasi[], jumlah: number) {
  const jarak = (l: Destinasi) => Math.hypot(l.lat - d.lat, l.lon - d.lon)
  return semua
    .filter((l) => l !== d)
    .sort((a, b) => jarak(a) - jarak(b))
    .slice(0, jumlah)
}

export const formatKm = (km: number) => `${km.toLocaleString('id-ID', { minimumFractionDigits: 1 })} km`

/** Nama tempat, ditambah jaraknya kalau titik berangkat sudah diisi. */
export const namaJarak = (d: Destinasi) => (d.km === undefined ? d.nama : `${d.nama}, ${formatKm(d.km)}`)

/** Citra satelit untuk tempat yang belum punya foto. */
export const urlSatelit = (d: Destinasi) => `${akar}satelit/${d.kategori}-${d.slug}.webp`

/** Halaman lisensi, dari teks seperti "CC BY-SA 4.0". `undefined` untuk domain publik. */
export function urlLisensi(lisensi: string) {
  if (lisensi === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/deed.id'
  const [, jenis, versi] = /^CC (BY(?:-SA)?) (\d\.\d)$/.exec(lisensi) ?? []
  return jenis && `https://creativecommons.org/licenses/${jenis.toLowerCase()}/${versi}/deed.id`
}

export const urlFoto = (file: string, kecil = false) => `${akar}foto/${file}${kecil ? '-kecil' : ''}.webp`
