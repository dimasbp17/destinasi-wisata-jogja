import { useEffect, useRef, useState, type FormEvent } from 'react'
import { bacaKoordinat, bulatkan, type Titik } from '../data/osrm'
import { useBerangkat } from './Berangkat'
import Ikon from './Ikon'

const pesanLokasi: Record<number, string> = {
  1: 'Izin lokasi ditolak. Izinkan lewat pengaturan browser, atau isi koordinatnya.',
  2: 'Lokasi tidak ditemukan. Isi koordinatnya saja.',
  3: 'Mencari lokasi terlalu lama. Coba lagi, atau isi koordinatnya.',
}

const id = 'pilih-titik-berangkat'

export function bukaTitikBerangkat() {
  // Entri riwayat tambahan, supaya tombol kembali menutup jendela dan tidak meninggalkan halaman.
  history.pushState({ ...history.state, jendela: true }, '')
  ;(document.getElementById(id) as HTMLDialogElement).showModal()
}

/** Jendela untuk melihat dan mengganti titik berangkat. Dibuka lewat `bukaTitikBerangkat()`. */
export default function TitikBerangkat() {
  const { titik, ganti, kembalikan } = useBerangkat()
  const jendela = useRef<HTMLDialogElement>(null)
  const [teks, setTeks] = useState('')
  const [proses, setProses] = useState('')
  const [galat, setGalat] = useState('')

  useEffect(() => {
    const saatKembali = () => jendela.current?.close()
    window.addEventListener('popstate', saatKembali)
    return () => window.removeEventListener('popstate', saatKembali)
  }, [])

  const saatTutup = () => {
    setGalat('')
    if (history.state?.jendela) history.back()
  }

  const hitung = async (baru: Titik) => {
    setGalat('')
    setProses('Menghitung jarak ke semua tempat…')
    try {
      await ganti(baru)
      setTeks('')
      jendela.current?.close()
    } catch (e) {
      setGalat((e as Error).message)
    }
    setProses('')
  }

  const kirim = (e: FormEvent) => {
    e.preventDefault()
    const baru = bacaKoordinat(teks)
    if (baru) hitung(baru)
    else setGalat('Tulis lintang dan bujur, misalnya -7.7829, 110.3671.')
  }

  const pakaiLokasi = () => {
    if (!navigator.geolocation) return setGalat('Browser ini tidak bisa membaca lokasi. Isi koordinatnya saja.')
    setGalat('')
    setProses('Mencari lokasimu…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => hitung(bulatkan({ lat: coords.latitude, lon: coords.longitude })),
      (e) => {
        setProses('')
        setGalat(pesanLokasi[e.code] ?? pesanLokasi[2])
      },
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  return (
    <dialog
      ref={jendela}
      id={id}
      aria-labelledby="judul-titik"
      onClose={saatTutup}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-3xl bg-white text-tinta backdrop:bg-tinta/60"
    >
      <form onSubmit={kirim} className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="judul-titik" className="pt-1.5 text-2xl sm:text-3xl">
            Mau berangkat dari mana?
          </h2>
          <button type="button" aria-label="Tutup" onClick={() => jendela.current?.close()} className="tombol-bulat -mt-1 -mr-1 shrink-0">
            <Ikon nama="tutup" />
          </button>
        </div>
        <p className="mt-2 text-redup">
          {titik ? (
            <>
              Sekarang dari <strong className="text-tinta">{`${titik.lat}, ${titik.lon}`}</strong>. Jarak, waktu, dan urutan semua tempat mengikuti titik ini.
            </>
          ) : (
            'Isi titik berangkatmu untuk melihat jarak dan waktu ke semua tempat. Daftarnya juga diurutkan dari yang terdekat.'
          )}
        </p>
        <label className="mt-6 block">
          <span className="label">Koordinat titik berangkat</span>
          <input
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder="Contoh: -7.7829, 110.3671"
            autoComplete="off"
            aria-invalid={!!galat}
            aria-describedby="bantuan-titik"
            className="isian"
          />
        </label>
        <p role="status" className={proses || galat ? 'mt-2' : ''}>
          {proses || <span className="font-semibold text-awas">{galat}</span>}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="submit" disabled={!!proses} className="tombol">
            Hitung jarak
          </button>
          <button type="button" disabled={!!proses} onClick={pakaiLokasi} className="tombol-garis">
            <Ikon nama="pin" />
            Pakai lokasi saya
          </button>
          {titik && (
            <button
              type="button"
              disabled={!!proses}
              onClick={() => {
                kembalikan()
                jendela.current?.close()
              }}
              className="tombol-garis"
            >
              Hapus titik ini
            </button>
          )}
        </div>
        <p id="bantuan-titik" className="mt-5 text-base text-redup">
          Di Google Maps, klik kanan atau tekan lama di peta untuk menyalin koordinat. Titik ini disimpan di browser ini
          saja, tetapi dikirim ke OSRM untuk menghitung rute dan ke Google saat tautan Maps dibuka.
        </p>
      </form>
    </dialog>
  )
}
