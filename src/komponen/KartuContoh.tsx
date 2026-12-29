import { Link } from 'react-router-dom'
import { urlFoto, type Destinasi } from '../data'
import { rentang } from '../data/biaya'
import { tiketContoh, type Contoh } from '../data/contohRencana'
import { keTautan } from '../data/rencana'

type Props = { contoh: Contoh; peta: Map<string, Destinasi>; onPakai?: () => void }

/** Kartu contoh rencana. Dibuka lewat tautan rencana, jadi rencana yang sudah ada tidak tertimpa tanpa ditanya. */
export default function KartuContoh({ contoh: c, peta, onPakai }: Props) {
  const { harga, belum } = tiketContoh(c, peta)
  const foto = peta.get(c.foto)!.foto[0]
  const hari = c.hari.map((isi) => ({ tanggal: '', jam: '', isi }))
  return (
    <div className="kotak flex h-full flex-col overflow-hidden">
      <img src={urlFoto(foto.file, true)} alt="" width={640} height={480} loading="lazy" className="aspect-video w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl">{c.judul}</h3>
        <p className="mt-1.5 text-base text-redup">{c.ket}</p>
        <div className={`mt-4 grid gap-3 ${c.hari.length > 1 ? 'grid-cols-2' : ''}`}>
          {c.hari.map((isi, i) => (
            <div key={isi[0]}>
              {c.hari.length > 1 && <p className="font-semibold">Hari {i + 1}</p>}
              <ol className="list-inside list-decimal text-base marker:text-redup">
                {isi.map((k) => (
                  <li key={k}>{peta.get(k)!.pendek}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-4 text-base">
          <span className="font-semibold">Tiket sekitar {rentang(harga)} per orang</span>
          {belum > 0 && <span className="text-redup">, belum termasuk {belum} tempat</span>}
        </p>
        <div className="mt-auto pt-5">
          <Link to={`/rencana?isi=${keTautan(hari)}`} onClick={onPakai} aria-label={`Pakai rencana ini: ${c.judul}`} className="tombol-garis w-full">
            Pakai rencana ini
          </Link>
        </div>
      </div>
    </div>
  )
}
