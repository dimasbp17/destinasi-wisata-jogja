import { Link } from 'react-router-dom'
import { formatKm, labelContoh, namaKategori, tautan, urlFoto, type Destinasi } from '../data'
import { angkutanUmum } from '../data/akses'
import { kunci } from '../data/osrm'
import Ikon from './Ikon'
import { TombolRencana, useRencana } from './Rencana'
import StatusAkses from './StatusAkses'
import TanpaFoto from './TanpaFoto'

type Props = {
  data: Destinasi
  tampilKategori?: boolean
  /** Bentuk foto. Deretan di Beranda memakai foto persegi. */
  rasio?: string
  /** Jam buka hari ini, tampil saat daftarnya disaring "Buka hari ini". */
  jam?: string
}

/** Kartu foto untuk daftar dan rekomendasi. */
export default function Kartu({ data: d, tampilKategori = false, rasio = 'aspect-4/3', jam }: Props) {
  const sudah = useRencana().kunjungan[kunci(d)]?.sudah
  const umum = angkutanUmum(d).ringkas
  return (
    <div className="group relative">
      <span className={`relative block overflow-hidden rounded-2xl bg-kabut ${rasio}`}>
        {d.foto[0] ? (
          <img src={urlFoto(d.foto[0].file, true)} alt="" width={640} height={480} loading="lazy" className="size-full object-cover" />
        ) : (
          <TanpaFoto data={d} />
        )}
        {d.foto[0]?.contoh && <span className="absolute top-3 right-3 rounded-full bg-tinta/70 px-2.5 py-0.5 text-sm text-white">{labelContoh(d)}</span>}
        {tampilKategori && <span className="lencana absolute top-3 left-3">{namaKategori[d.kategori]}</span>}
        {(d.tutup || d.peringatan) && (
          <span className="absolute inset-x-0 bottom-0 flex gap-2 bg-awas px-4 py-2.5 text-base leading-snug font-semibold text-white">
            <Ikon nama="awas" className="mt-px size-5" />
            {d.tutup ?? d.peringatan}
          </span>
        )}
      </span>
      <span className="mt-4 block">
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            {d.km !== undefined && (
              <span className="flex items-baseline gap-2 text-base tabular-nums">
                <span className="font-bold text-aksen">{formatKm(d.km)}</span>
                <span className="text-redup">± {d.menit} menit</span>
              </span>
            )}
            {/* Tautannya dilebarkan ke seluruh kartu, supaya tombol rencana tidak berada di dalam tautan. */}
            <Link
              to={tautan(d)}
              className="mt-1 block rounded-sm font-judul text-xl leading-snug font-bold underline-offset-4 group-hover:underline after:absolute after:inset-0"
            >
              {d.nama}
            </Link>
          </span>
          <TombolRencana data={d} className="relative z-1 shrink-0" />
        </span>
        {sudah && (
          <span className="mt-1 flex items-center gap-1.5 text-base font-semibold text-aman">
            <Ikon nama="centang" className="size-5" />
            Sudah dikunjungi
          </span>
        )}
        <span className="mt-1 flex items-start gap-1.5 text-base text-redup">
          <Ikon nama="pin" className="mt-0.5 size-5" />
          {[d.kapanewon, d.wilayah, d.jenis].filter(Boolean).join(', ')}
        </span>
        {jam && <span className="mt-1 block text-base font-semibold text-aman">Hari ini buka {jam}</span>}
        <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-judul text-xl font-bold">{d.retribusi}</span>
          <span className="text-base">
            <StatusAkses data={d} />
          </span>
        </span>
        {umum && (
          <span className="mt-1 flex items-center gap-1.5 text-base text-redup">
            <Ikon nama="bus" className="size-5" />
            {umum}
          </span>
        )}
      </span>
    </div>
  )
}
