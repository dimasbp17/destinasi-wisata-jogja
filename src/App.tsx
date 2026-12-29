import { Route, Routes, useLocation } from 'react-router-dom'
import Beranda from './halaman/Beranda'
import Daftar from './halaman/Daftar'
import Detail from './halaman/Detail'
import Panduan from './halaman/Panduan'
import Privasi from './halaman/Privasi'
import Rencana from './halaman/Rencana'
import TidakAda from './halaman/TidakAda'
import { useBerangkat } from './komponen/Berangkat'
import Kaki from './komponen/Kaki'
import Kepala from './komponen/Kepala'
import PosisiGulir from './komponen/PosisiGulir'
import StatusWeb from './komponen/StatusWeb'
import TitikBerangkat from './komponen/TitikBerangkat'
import type { Kategori } from './data'

/** Halaman yang dibuka dengan foto, jadi menunya menumpang di atas foto. Halaman detail ditambahkan di bawah. */
const berfoto = ['/', '/jelajah', '/pantai', '/candi', '/alam', '/museum', '/kota', '/rekreasi', '/kuliner', '/oleh-oleh', '/panduan', '/rencana']

export default function App() {
  const { pathname } = useLocation()
  const { cari } = useBerangkat()
  const [, kategori, slug] = pathname.split('/')
  const diFoto = berfoto.includes(pathname) || (berfoto.includes(`/${kategori}`) && !!cari(kategori as Kategori, slug))
  return (
    <div className="relative flex min-h-dvh flex-col">
      <PosisiGulir />
      <button
        type="button"
        className="tombol fixed top-2 left-2 z-40 not-focus:sr-only"
        onClick={() => (document.getElementById('hasil') ?? document.getElementById('isi'))?.focus()}
      >
        Lewati ke isi
      </button>
      <Kepala diFoto={diFoto} />
      <TitikBerangkat />
      <main id="isi" tabIndex={-1} className={`flex-1 outline-none ${pathname === '/' ? '' : 'pb-20'}`}>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/jelajah" element={<Daftar key="semua" />} />
          <Route path="/pantai" element={<Daftar key="pantai" kategori="pantai" />} />
          <Route path="/candi" element={<Daftar key="candi" kategori="candi" />} />
          <Route path="/alam" element={<Daftar key="alam" kategori="alam" />} />
          <Route path="/museum" element={<Daftar key="museum" kategori="museum" />} />
          <Route path="/kota" element={<Daftar key="kota" kategori="kota" />} />
          <Route path="/rekreasi" element={<Daftar key="rekreasi" kategori="rekreasi" />} />
          <Route path="/kuliner" element={<Daftar key="kuliner" kategori="kuliner" />} />
          <Route path="/oleh-oleh" element={<Daftar key="oleh-oleh" kategori="oleh-oleh" />} />
          <Route path="/pantai/:slug" element={<Detail kategori="pantai" />} />
          <Route path="/candi/:slug" element={<Detail kategori="candi" />} />
          <Route path="/alam/:slug" element={<Detail kategori="alam" />} />
          <Route path="/museum/:slug" element={<Detail kategori="museum" />} />
          <Route path="/kota/:slug" element={<Detail kategori="kota" />} />
          <Route path="/rekreasi/:slug" element={<Detail kategori="rekreasi" />} />
          <Route path="/kuliner/:slug" element={<Detail kategori="kuliner" />} />
          <Route path="/oleh-oleh/:slug" element={<Detail kategori="oleh-oleh" />} />
          <Route path="/panduan" element={<Panduan />} />
          <Route path="/privasi" element={<Privasi />} />
          <Route path="/rencana" element={<Rencana />} />
          <Route path="*" element={<TidakAda />} />
        </Routes>
      </main>
      <Kaki />
      <StatusWeb />
    </div>
  )
}
