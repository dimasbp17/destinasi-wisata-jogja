import { Route, Routes, useLocation } from 'react-router-dom'
import Beranda from './halaman/Beranda'
import Daftar from './halaman/Daftar'
import Detail from './halaman/Detail'
import Keluarga from './halaman/Keluarga'
import Panduan from './halaman/Panduan'
import TidakAda from './halaman/TidakAda'
import Kaki from './komponen/Kaki'
import Kepala from './komponen/Kepala'
import PosisiGulir from './komponen/PosisiGulir'
import TitikBerangkat from './komponen/TitikBerangkat'

/** Halaman yang dibuka dengan foto selebar layar, jadi menunya menumpang di atas foto. */
const berfoto = ['/', '/jelajah', '/pantai', '/candi', '/alam', '/museum']

export default function App() {
  const { pathname } = useLocation()
  return (
    <div className="relative flex min-h-dvh flex-col">
      <PosisiGulir />
      <Kepala diFoto={berfoto.includes(pathname)} />
      <TitikBerangkat />
      <main className={`flex-1 ${pathname === '/' ? '' : 'pb-20'}`}>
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
      <Kaki />
    </div>
  )
}
