import { Link } from 'react-router-dom'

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
    ],
  },
  {
    judul: 'Rencanakan',
    isi: [
      ['/rencana', 'Rencana perjalanan'],
      ['/jelajah?kunjungan=sudah', 'Sudah dikunjungi'],
      ['/panduan', 'Tips sebelum ke pantai'],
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

const gaya = 'inline-block py-1 text-redup underline-offset-3 hover:text-tinta hover:underline'

export default function Kaki() {
  return (
    <footer className="border-t border-langit/40 bg-kabut py-12">
      <div className="wadah grid gap-10 text-base sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1.2fr_1.6fr]">
        <div>
          <p className="font-judul text-xl font-extrabold tracking-tight">Wisata Jogja</p>
          <p className="mt-3 max-w-sm text-redup">
            Data disusun 27–28 Desember 2026 dan tidak diperbarui otomatis.
          </p>
        </div>
        {kolom.map((k) => (
          <nav key={k.judul} aria-label={k.judul}>
            <p className="font-judul text-lg font-bold">{k.judul}</p>
            <ul className="mt-2">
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
        <div>
          <p className="font-judul text-lg font-bold">Sumber</p>
          <ul className="mt-2">
            {sumber.map(([url, label]) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer" className={gaya}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-redup">Kredit foto ada di halaman tiap tempat.</p>
        </div>
      </div>
    </footer>
  )
}
