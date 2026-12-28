import { Link } from 'react-router-dom'
import Pemandangan from './Pemandangan'

const kolom = [
  {
    judul: 'Jelajahi',
    isi: [
      ['/jelajah', 'Semua tempat'],
      ['/pantai', 'Pantai'],
      ['/candi', 'Candi'],
      ['/alam', 'Wisata alam'],
      ['/museum', 'Museum'],
      ['/kota', 'Kota dan budaya'],
      ['/rekreasi', 'Rekreasi'],
      ['/kuliner', 'Kuliner'],
      ['/oleh-oleh', 'Oleh-oleh'],
    ],
  },
  {
    judul: 'Rencanakan',
    isi: [
      ['/rencana', 'Rencana perjalanan'],
      ['/jelajah?kunjungan=sudah', 'Sudah dikunjungi'],
      ['/panduan', 'Tips sebelum ke pantai'],
      ['/privasi', 'Privasi dan hapus data'],
    ],
  },
]

const sumber = [
  ['https://project-osrm.org', 'Rute dari OSRM'],
  ['https://www.openstreetmap.org/copyright', 'Peta © kontributor OpenStreetMap'],
  ['https://open-meteo.com', 'Cuaca dari Open-Meteo, CC BY 4.0'],
  ['https://commons.wikimedia.org', 'Foto dari Wikimedia Commons'],
  ['https://cloudless.eox.at', 'Citra satelit EOxCloudless 2016, CC BY 4.0'],
]

const gaya = 'inline-block py-1 text-langit underline-offset-3 hover:text-white hover:underline'

export default function Kaki() {
  return (
    <footer>
      <Pemandangan />
      <div className="bg-tinta pt-10 pb-10 text-base text-langit">
        <div className="wadah grid gap-x-8 gap-y-10 sm:grid-cols-[1.4fr_1fr] lg:grid-cols-[1.6fr_1.5fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-judul text-3xl font-extrabold tracking-tight text-white">Wisata Jogja</p>
            <p className="mt-3 max-w-xs">Data disusun 27–28 Desember 2026 dan tidak diperbarui otomatis. Cek lagi sebelum berangkat.</p>
          </div>
          {kolom.map((k, i) => (
            <nav key={k.judul} aria-label={k.judul}>
              <p className="font-judul text-lg font-bold text-white">{k.judul}</p>
              <ul className={`mt-2 ${i === 0 ? 'grid grid-cols-2 gap-x-6' : ''}`}>
                {k.isi.map(([ke, label]) => (
                  <li key={ke}>
                    <Link to={ke} className={gaya}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="wadah mt-12">
          <ul className="flex flex-wrap gap-x-6 border-t border-white/15 pt-5 text-sm">
            {sumber.map(([url, label]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer" className={gaya}>
                  {label}
                </a>
              </li>
            ))}
            <li className="py-1">Kredit dan lisensi foto ada di halaman tiap tempat. Semua foto diperkecil, sebagian dipotong.</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
