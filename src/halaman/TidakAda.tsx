import { Link } from 'react-router-dom'

export default function TidakAda() {
  return (
    <div className="wadah py-10">
      <title>Halaman tidak ditemukan | Destinasi Wisata Jogja</title>
      <h1 className="text-4xl">Halaman tidak ditemukan</h1>
      <p className="mt-3">
        Alamatnya mungkin salah.{' '}
        <Link className="tautan" to="/jelajah">
          Lihat semua destinasi
        </Link>
      </p>
    </div>
  )
}
