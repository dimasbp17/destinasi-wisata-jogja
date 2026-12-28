import { useState, type FormEvent } from 'react'
import { bacaKoordinat, bulatkan, type Titik } from '../data/osrm'
import { useBerangkat } from './Berangkat'

const pesanLokasi: Record<number, string> = {
  1: 'Izin lokasi ditolak. Izinkan lewat pengaturan browser, atau isi koordinatnya.',
  2: 'Lokasi tidak ditemukan. Isi koordinatnya saja.',
  3: 'Mencari lokasi terlalu lama. Coba lagi, atau isi koordinatnya.',
}

/** Bilah di bawah menu untuk melihat dan mengganti titik berangkat. */
export default function TitikBerangkat() {
  const { titik, ganti, kembalikan } = useBerangkat()
  const [buka, setBuka] = useState(false)
  const [teks, setTeks] = useState('')
  const [proses, setProses] = useState('')
  const [galat, setGalat] = useState('')

  const hitung = async (baru: Titik) => {
    setGalat('')
    setProses('Menghitung jarak ke semua tempat…')
    try {
      await ganti(baru)
      setTeks('')
      setBuka(false)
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
    <section aria-label="Titik berangkat" className="bg-laut-muda">
      <div className="wadah py-1.5 text-base">
        <div className="flex items-center justify-between gap-3">
          <p>
            Berangkat dari{' '}
            <strong className="text-laut">{titik ? `${titik.lat}, ${titik.lon}` : 'Rewulu Kulon'}</strong>
          </p>
          <button
            type="button"
            aria-expanded={buka}
            onClick={() => {
              setBuka(!buka)
              setGalat('')
            }}
            className="tautan min-h-11 cursor-pointer px-1 font-bold"
          >
            {buka ? 'Tutup' : 'Ganti'}
          </button>
        </div>
        {buka && (
          <form onSubmit={kirim} className="max-w-2xl pt-1 pb-4">
            <label>
              <span className="mb-1 block font-bold">Koordinat titik berangkat</span>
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
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" disabled={!!proses} className="tombol cursor-pointer disabled:opacity-60">
                Hitung jarak
              </button>
              <button
                type="button"
                disabled={!!proses}
                onClick={pakaiLokasi}
                className="tombol-garis cursor-pointer bg-white disabled:opacity-60"
              >
                Pakai lokasi saya
              </button>
              {titik && (
                <button
                  type="button"
                  disabled={!!proses}
                  onClick={() => {
                    kembalikan()
                    setGalat('')
                    setBuka(false)
                  }}
                  className="tombol-garis cursor-pointer bg-white disabled:opacity-60"
                >
                  Kembali ke Rewulu Kulon
                </button>
              )}
            </div>
            <p id="bantuan-titik" className="mt-3 text-redup">
              Di Google Maps, klik kanan atau tekan lama di peta untuk menyalin koordinat. Titik ini disimpan di browser
              ini saja, tetapi dikirim ke OSRM untuk menghitung rute dan ke Google saat tautan Maps dibuka.
            </p>
          </form>
        )}
        <p role="status" className={proses || galat ? 'pb-3' : ''}>
          {proses || <span className="font-bold text-awas">{galat}</span>}
        </p>
      </div>
    </section>
  )
}
