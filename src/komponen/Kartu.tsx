import { Link } from 'react-router-dom'
import { formatKm, namaKategori, tautan, urlFoto, type Destinasi } from '../data'
import StatusMobil from './StatusMobil'
import TanpaFoto from './TanpaFoto'

type Props = { data: Destinasi; tampilKategori?: boolean }

/** Kartu foto untuk daftar dan rekomendasi. */
export default function Kartu({ data: d, tampilKategori = false }: Props) {
  return (
    <Link to={tautan(d)} className="group block rounded-3xl">
      <span className="relative block aspect-4/3 overflow-hidden rounded-3xl bg-laut-muda">
        {d.foto[0] ? (
          <img
            src={urlFoto(d.foto[0].file, true)}
            alt=""
            width={480}
            height={360}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <TanpaFoto kategori={d.kategori} />
        )}
        <span className="absolute inset-x-3 top-3 flex flex-wrap gap-2">
          <span className="lencana tabular-nums">{formatKm(d.km)}</span>
          {tampilKategori && <span className="lencana">{namaKategori[d.kategori]}</span>}
        </span>
        {(d.tutup || d.peringatan) && (
          <span className="absolute inset-x-0 bottom-0 bg-awas px-4 py-2 text-base leading-snug font-bold text-white">
            {d.tutup ?? d.peringatan}
          </span>
        )}
      </span>
      <span className="mt-3 block px-1">
        <span className="block font-judul text-xl font-bold text-laut underline-offset-4 group-hover:underline">
          {d.nama}
        </span>
        <span className="block text-base text-redup">
          {[d.wilayah, d.jenis, `± ${d.menit} menit`].filter(Boolean).join(', ')}
        </span>
        <span className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-base">
          <span className="font-bold">{d.retribusi}</span>
          <StatusMobil level={d.mobil.level} />
        </span>
      </span>
    </Link>
  )
}
