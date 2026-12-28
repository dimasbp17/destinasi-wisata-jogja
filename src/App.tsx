import { Link, NavLink, Route, Routes } from 'react-router-dom'
import Beranda from './halaman/Beranda'
import Daftar from './halaman/Daftar'
import Detail from './halaman/Detail'
import Keluarga from './halaman/Keluarga'
import Panduan from './halaman/Panduan'
import TidakAda from './halaman/TidakAda'
import PosisiGulir from './komponen/PosisiGulir'
import TitikBerangkat from './komponen/TitikBerangkat'

const menu = [
  { ke: '/pantai', label: 'Pantai' },
  { ke: '/candi', label: 'Candi' },
  { ke: '/alam', label: 'Alam' },
  { ke: '/museum', label: 'Museum' },
  { ke: '/keluarga', label: 'Keluarga' },
  { ke: '/panduan', label: 'Panduan' },
]

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <PosisiGulir />
      <header className="bg-laut text-white">
        <div className="wadah flex flex-wrap items-center justify-between gap-x-6 py-2">
          <Link to="/" className="py-2 font-judul text-xl font-bold">
            Destinasi Wisata Jogja
          </Link>
          <nav aria-label="Menu utama" className="-mx-1.5 flex pb-1 text-[0.95rem] sm:-mx-2.5 sm:gap-1 sm:pb-0 sm:text-[length:inherit]">
            {menu.map((m) => (
              <NavLink
                key={m.ke}
                to={m.ke}
                className={({ isActive }) =>
                  `rounded-xl px-1.5 py-2 whitespace-nowrap sm:px-3 ${isActive ? 'bg-white font-bold text-laut' : 'hover:bg-white/15'}`
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <TitikBerangkat />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/jelajah" element={<Daftar key="semua" />} />
          <Route path="/pantai" element={<Daftar key="pantai" kategori="pantai" />} />
          <Route path="/candi" element={<Daftar key="candi" kategori="candi" />} />
          <Route path="/alam" element={<Daftar key="alam" kategori="alam" />} />
          <Route path="/museum" element={<Daftar key="museum" kategori="museum" />} />
          <Route path="/pantai/:slug" element={<Detail kategori="pantai" />} />
          <Route path="/candi/:slug" element={<Detail kategori="candi" />} />
          <Route path="/alam/:slug" element={<Detail kategori="alam" />} />
          <Route path="/museum/:slug" element={<Detail kategori="museum" />} />
          <Route path="/keluarga" element={<Keluarga />} />
          <Route path="/panduan" element={<Panduan />} />
          <Route path="*" element={<TidakAda />} />
        </Routes>
      </main>
      <footer className="mt-10 bg-laut text-white">
        <div className="wadah py-8">
          <p className="font-judul text-lg font-bold">Destinasi Wisata Jogja</p>
          <p className="mt-2 max-w-prose text-base text-white/80">
            Data pantai disusun 27 Desember 2026 dan data candi, wisata alam, serta museum 28 Desember 2026, tidak diperbarui otomatis. Rute:
            OSRM. Data peta © kontributor OpenStreetMap. Foto dari Wikimedia Commons, kredit ada di halaman tiap
            tempat.
          </p>
        </div>
      </footer>
    </div>
  )
}
