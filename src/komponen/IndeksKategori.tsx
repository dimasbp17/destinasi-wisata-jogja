import { useState } from 'react'
import { Link } from 'react-router-dom'
import { labelContoh, namaKategori, tautan, urlFoto, type Kategori } from '../data'
import { useBerangkat } from './Berangkat'

/** Kategori, tempat yang fotonya dipakai, dan urutan fotonya di data. */
const isi: [kategori: Kategori, slug: string, foto: number][] = [
  ['pantai', 'wediombo', 0],
  ['candi', 'sewu', 1],
  ['alam', 'goa-jomblang', 0],
  ['museum', 'wahanarata', 1],
  ['kota', 'kasongan', 0],
  ['rekreasi', 'heha-sky-view', 0],
  ['kuliner', 'sate-klathak-pak-pong', 0],
  ['oleh-oleh', 'geplak-mbok-tumpuk', 0],
]

/**
 * Kategori sebagai daftar isi majalah. Di desktop, foto di kanan mengikuti nama yang ditunjuk.
 * Di layar kecil tiap nama menumpang di atas fotonya sendiri.
 */
export default function IndeksKategori() {
  const { perKategori, cari } = useBerangkat()
  const [aktif, setAktif] = useState(0)
  const baris = isi.map(([k, slug, n]) => {
    const d = cari(k, slug)!
    return { k, d, foto: d.foto[n] ?? d.foto[0] }
  })
  const terpilih = baris[aktif]

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:pl-[max(1.5rem,calc(50%-34.5rem))]">
      <div className="lg:py-6">
        <h2 className="wadah text-3xl sm:text-4xl lg:px-0">Mau lihat apa?</h2>
        <ul className="mt-6 lg:mt-7">
          {baris.map(({ k, foto }, i) => (
            <li key={k}>
              <Link
                to={`/${k}`}
                onMouseEnter={() => setAktif(i)}
                onFocus={() => setAktif(i)}
                className={`relative isolate flex h-32 items-end justify-between gap-4 overflow-hidden px-4 pb-4 text-white -outline-offset-4 sm:h-40 sm:px-6 lg:h-auto lg:items-baseline lg:justify-start lg:overflow-visible lg:px-0 lg:py-1.5 lg:outline-offset-0 ${
                  i === aktif ? 'lg:text-tinta' : 'lg:text-redup'
                }`}
              >
                <img
                  src={urlFoto(foto.file)}
                  alt=""
                  width={foto.lebar}
                  height={foto.tinggi}
                  loading="lazy"
                  className="absolute inset-0 -z-20 size-full object-cover lg:hidden"
                />
                <span className="absolute inset-0 -z-10 bg-linear-to-t from-tinta/85 via-tinta/50 to-tinta/10 lg:hidden" />
                <span
                  className={`font-judul text-4xl leading-none font-extrabold tracking-[-0.03em] decoration-aksen decoration-4 underline-offset-8 lg:text-[3.4rem] ${
                    i === aktif ? 'lg:underline' : ''
                  }`}
                >
                  {namaKategori[k]}
                </span>
                <span className="text-base whitespace-nowrap">{perKategori[k].length} tempat</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative hidden min-h-160 overflow-hidden bg-kabut lg:block">
        {baris.map(({ k, foto }, i) => (
          <img
            key={k}
            src={urlFoto(foto.file)}
            alt=""
            width={foto.lebar}
            height={foto.tinggi}
            loading="lazy"
            className={`absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${i === aktif ? '' : 'opacity-0'}`}
          />
        ))}
        <Link
          to={tautan(terpilih.d)}
          className="absolute bottom-0 left-0 bg-white py-2.5 pr-5 pl-4 text-base font-semibold underline-offset-4 hover:underline"
        >
          {terpilih.foto.contoh ? `${labelContoh(terpilih.d)}, dari halaman ${terpilih.d.nama}` : terpilih.d.nama}
        </Link>
      </div>
    </div>
  )
}
