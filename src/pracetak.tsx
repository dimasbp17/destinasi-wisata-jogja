import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { perKategori, semuaDestinasi, tautan, type Kategori } from './data'
import { akar } from './data/akar'
import { isi, sampul } from './halaman/Daftar'
import { PenyediaBerangkat } from './komponen/Berangkat'
import { PenyediaRencana } from './komponen/Rencana'

export type Halaman = {
  /** Tanpa garis miring di depan. Kosong untuk beranda. */
  jalur: string
  judul: string
  ket: string
  /** Nama berkas di `public/foto`, tanpa `.webp`. */
  foto?: string
  /** Tidak perlu muncul di mesin pencari. */
  sembunyi?: boolean
}

/** Memotong di akhir kata, supaya muat di hasil pencarian. */
const ringkas = (teks: string, maks = 160) => (teks.length <= maks ? teks : `${teks.slice(0, maks - 1).replace(/[\s,.;:(]+\S*$/, '')}…`)

const daftar = (kategori: Kategori | 'semua', jalur: string): Halaman => ({
  jalur,
  judul: isi[kategori].judul,
  ket: ringkas(`${isi[kategori].ket} Lihat jam buka, harga tiket, kondisi jalan, dan petanya.`),
  foto: sampul[kategori].foto,
})

/** Semua halaman yang dibuatkan berkas HTML-nya sendiri saat build. */
export const halaman: Halaman[] = [
  {
    jalur: '',
    judul: 'Wisata Jogja',
    ket: `${semuaDestinasi.length} tempat di sekitar Jogja: pantai, candi, wisata alam, museum, budaya, rekreasi, kuliner, dan oleh-oleh, lengkap dengan jam buka dan harga tiket.`,
    foto: 'sampul-candi',
  },
  daftar('semua', 'jelajah'),
  ...(Object.keys(perKategori) as Kategori[]).map((k) => daftar(k, k)),
  ...semuaDestinasi.map((d) => ({ jalur: tautan(d).slice(1), judul: d.nama, ket: ringkas(d.deskripsi), foto: d.foto[0]?.file })),
  { jalur: 'panduan', judul: 'Tips pantai', ket: 'Kondisi jalan, retribusi, parkir, gelombang, dan arus balik di pantai Gunungkidul, Bantul, dan Kulon Progo.', foto: 'sampul-pantai' },
  { jalur: 'privasi', judul: 'Privasi', ket: 'Data apa saja yang disimpan web ini dan cara menghapusnya.' },
  { jalur: 'rencana', judul: 'Rencana perjalanan', ket: 'Susun tempat yang ingin dikunjungi per hari.', sembunyi: true },
]

export const pracetak = (jalur: string) =>
  renderToString(
    <StaticRouter basename={akar.slice(0, -1)} location={akar + jalur}>
      <PenyediaBerangkat>
        <PenyediaRencana>
          <App />
        </PenyediaRencana>
      </PenyediaBerangkat>
    </StaticRouter>,
  )
