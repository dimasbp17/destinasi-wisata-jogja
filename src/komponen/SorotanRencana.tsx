import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { urlFoto, type Destinasi } from '../data'
import { rentang } from '../data/biaya'
import { contohRencana, tiketContoh } from '../data/contohRencana'
import { keTautan } from '../data/rencana'

/** Satu contoh rencana ditampilkan besar, sisanya dipilih dari daftar judul. */
export default function SorotanRencana({ peta, onPakai }: { peta: Map<string, Destinasi>; onPakai?: () => void }) {
  const semua = contohRencana(peta)
  // Dibuka dengan hutan pinus, karena foto Drini dan Prambanan sudah tampil di atasnya.
  const [pilih, setPilih] = useState(() => Math.max(0, semua.findIndex((x) => x.foto === 'alam/pinus-sari')))
  const atas = useRef<HTMLDivElement>(null)
  const c = semua[pilih]
  if (!c) return null
  const foto = peta.get(c.foto)!.foto[0]
  const { harga, belum } = tiketContoh(c, peta)

  const ganti = (i: number) => {
    setPilih(i)
    // Di HP daftar judulnya ada di bawah, jadi rencana yang baru dipilih dibawa ke layar.
    const letak = atas.current!.getBoundingClientRect()
    if (letak.top < 0) atas.current!.scrollIntoView()
  }

  return (
    <div ref={atas} className="scroll-mt-(--tinggi-kepala) lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="relative isolate flex min-h-120 flex-col justify-end overflow-hidden bg-tinta text-white lg:min-h-176">
        <img
          key={foto.file}
          src={urlFoto(foto.file)}
          alt=""
          width={foto.lebar}
          height={foto.tinggi}
          loading="lazy"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-tinta/90 via-tinta/60 to-transparent" />
        <div className="px-4 pt-40 pb-8 sm:px-6 lg:pr-12 lg:pb-12 lg:pl-[max(1.5rem,calc(93.478%-34.5rem))]">
          <h2 className="text-lg font-semibold tracking-normal text-white">Contoh rencana perjalanan</h2>
          <h3 className="mt-2 text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-6xl">{c.judul}</h3>
          <p className="mt-4 max-w-prose text-lg">{c.ket}</p>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-10 px-4 pt-8 sm:px-6 lg:py-2 lg:pr-[max(1.5rem,calc(107.5%-34.5rem))] lg:pl-12">
        <div>
          <div className={c.hari.length > 1 ? 'grid gap-6 sm:grid-cols-2' : ''}>
            {c.hari.map((isi, h) => (
              <div key={isi[0]}>
                {c.hari.length > 1 && <h4 className="mb-1 font-judul text-lg font-bold">Hari {h + 1}</h4>}
                <ol>
                  {isi.map((k, n) => (
                    <li key={k} className="flex items-baseline gap-4 border-b border-garis py-2.5">
                      <span className="w-5 font-judul text-lg font-bold text-aksen tabular-nums">{n + 1}</span>
                      <span className="text-lg font-semibold">{peta.get(k)!.pendek}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="mt-5">
            <span className="font-semibold">Tiket sekitar {rentang(harga)} per orang</span>
            {belum > 0 && <span className="text-redup">, belum termasuk {belum} tempat</span>}
          </p>
          <Link
            to={`/rencana?isi=${keTautan(c.hari.map((isi) => ({ tanggal: '', jam: '', isi })))}`}
            onClick={onPakai}
            aria-label={`Pakai rencana ini: ${c.judul}`}
            className="tombol mt-5 w-full sm:w-auto"
          >
            Pakai rencana ini
          </Link>
        </div>
        <div>
          <h4 className="font-judul text-lg font-bold">Pilih rencana lain</h4>
          <div role="group" aria-label="Contoh rencana" className="mt-1 grid sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1 xl:grid-cols-2">
            {semua.map((x, i) => (
              <button
                key={x.judul}
                type="button"
                aria-pressed={i === pilih}
                onClick={() => ganti(i)}
                className="min-h-11 cursor-pointer py-1.5 text-left text-base leading-snug text-redup underline-offset-4 hover:text-aksen-tua hover:underline aria-pressed:font-bold aria-pressed:text-tinta"
              >
                {x.judul}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
