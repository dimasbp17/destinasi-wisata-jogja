import { Link } from 'react-router-dom'

export default function TidakAda() {
  return (
    <div className="wadah py-10">
      <title>Halaman tidak ditemukan | Wisata Jogja</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-4xl">Halaman tidak ditemukan</h1>
      <p className="mt-3">
        Alamatnya mungkin salah.{' '}
        <Link className="tautan" to="/jelajah">
          Lihat semua tempat
        </Link>
      </p>
    </div>
  )
}
