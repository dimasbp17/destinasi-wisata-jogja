import { useState } from 'react'
import { useBerangkat } from './Berangkat'
import { useRencana } from './Rencana'

/** Menghapus akun beserta isinya, atau hanya data di browser ini kalau pengguna belum masuk. */
export default function HapusData() {
  const { kembalikan } = useBerangkat()
  const { akun, hapusAkun, kosongkan } = useRencana()
  const [tahap, setTahap] = useState<'awal' | 'yakin' | 'proses'>('awal')
  const [pesan, setPesan] = useState('')
  const [galat, setGalat] = useState('')

  const hapus = async () => {
    setPesan('')
    setGalat('')
    if (akun) {
      setTahap('proses')
      try {
        if (!(await hapusAkun())) return setTahap('awal')
      } catch (e) {
        setGalat((e as Error).message)
        return setTahap('awal')
      }
      setPesan('Akun dan semua datamu di web ini sudah dihapus.')
    } else {
      kosongkan()
      setPesan('Semua datamu di browser ini sudah dihapus.')
    }
    kembalikan()
    setTahap('awal')
  }

  return (
    <div className="kotak mt-4 p-5 sm:p-6">
      <h3 className="text-xl">{akun ? 'Hapus akun dan semua data' : 'Hapus data di browser ini'}</h3>
      <p className="mt-2">
        {akun
          ? `Kamu masuk sebagai ${akun.nama}. Yang dihapus: akunmu di web ini, rencana, tanda dikunjungi, catatan, dan titik berangkat di browser ini. Akun Google-mu sendiri tidak terhapus.`
          : 'Yang dihapus: rencana, tanda dikunjungi, catatan, dan titik berangkat di browser ini. Kalau pernah masuk dengan Google, masuk dulu di halaman Rencana untuk menghapus data di akunmu juga.'}
      </p>
      {tahap === 'awal' ? (
        <button type="button" className="tombol-garis mt-4" onClick={() => setTahap('yakin')}>
          {akun ? 'Hapus akun dan data' : 'Hapus data'}
        </button>
      ) : (
        <div role="group" aria-label="Konfirmasi hapus" className="mt-4">
          <p className="font-semibold text-awas">
            Data yang dihapus tidak bisa dikembalikan.{akun && ' Google akan memintamu masuk sekali lagi untuk memastikan ini kamu.'}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" autoFocus className="tombol-garis" disabled={tahap === 'proses'} onClick={() => setTahap('awal')}>
              Batal
            </button>
            <button type="button" className="tombol bg-awas hover:bg-tinta" disabled={tahap === 'proses'} onClick={hapus}>
              {tahap === 'proses' ? 'Menghapus…' : 'Ya, hapus semuanya'}
            </button>
          </div>
        </div>
      )}
      <p role="status" className={pesan || galat ? 'mt-3 font-semibold' : ''}>
        {pesan ? <span className="text-aman">{pesan}</span> : <span className="text-awas">{galat}</span>}
      </p>
    </div>
  )
}
