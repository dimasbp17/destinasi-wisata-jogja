import { daftarDalam, pecahKalimat, potong } from '../data/kalimat'
import Ikon from './Ikon'

function Kalimat({ teks }: { teks: string }) {
  return potong(teks).map((p, i) =>
    p.jenis === 'penting' ? (
      <strong key={i} className="font-bold">
        {p.teks}
      </strong>
    ) : p.jenis === 'sumber' ? (
      <span key={i} className="text-sm font-normal text-redup">
        {p.teks}
      </span>
    ) : (
      p.teks
    ),
  )
}

function Poin({ teks }: { teks: string }) {
  const daftar = daftarDalam(teks)
  return (
    <li className={/tidak ditemukan|belum (pasti|ditemukan|ada info|ada kabar|ada keterangan|diketahui)/i.test(teks) ? 'text-redup' : ''}>
      {daftar ? (
        <>
          <Kalimat teks={daftar.pembuka} />
          <ul className="mt-1 list-[circle] pl-5">
            {daftar.isi.map((t) => (
              <li key={t}>
                <Kalimat teks={t} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Kalimat teks={teks} />
      )}
    </li>
  )
}

type Props = {
  teks: string
  /** Kalimat pertama ditulis sebagai jawaban utama, sisanya sebagai poin. */
  utama?: boolean
  /** Jumlah poin yang langsung terlihat. Sisanya dilipat. */
  batas?: number
}

/** Paragraf panjang dari data, ditampilkan sebagai poin pendek. */
export default function TeksRapi({ teks, utama = false, batas = 3 }: Props) {
  const kalimat = pecahKalimat(teks)
  if (kalimat.length === 1 && !daftarDalam(teks)) return <p className={utama ? 'font-semibold' : ''}><Kalimat teks={teks} /></p>
  const poin = utama ? kalimat.slice(1) : kalimat
  // Melipat satu poin saja tidak menghemat tempat.
  const tampil = poin.length > batas + 1 ? batas : poin.length
  return (
    <>
      {utama && (
        <p className="font-semibold">
          <Kalimat teks={kalimat[0]} />
        </p>
      )}
      {poin.length > 0 && (
        <ul className={`daftar ${utama ? 'mt-1.5' : ''}`}>
          {poin.slice(0, tampil).map((t) => (
            <Poin key={t} teks={t} />
          ))}
        </ul>
      )}
      {tampil < poin.length && (
        <details className="group/lipat">
          <summary className="mt-1 inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-aksen-tua [&::-webkit-details-marker]:hidden">
            <span className="group-open/lipat:hidden">Lihat {poin.length - tampil} keterangan lain</span>
            <span className="hidden group-open/lipat:inline">Tutup</span>
            <Ikon nama="turun" className="size-5 group-open/lipat:rotate-180" />
          </summary>
          <ul className="daftar">
            {poin.slice(tampil).map((t) => (
              <Poin key={t} teks={t} />
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
