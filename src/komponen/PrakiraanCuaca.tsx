import type { Destinasi } from '../data'
import { artiKode, kategoriOmbak } from '../data/cuaca'
import Ikon from './Ikon'
import { useCuaca } from './useCuaca'

const hariSingkat = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
export const meter = (m: number) => `${m.toLocaleString('id-ID', { maximumFractionDigits: 1 })}\u00a0m`

/** Halaman BMKG untuk laut di depan tiap kabupaten. */
const perairan: Record<string, string> = {
  Gunungkidul: 'https://maritim.bmkg.go.id/cuaca/perairan/perairan-gunungkidul',
  Bantul: 'https://maritim.bmkg.go.id/cuaca/perairan/perairan-bantul',
  'Kulon Progo': 'https://maritim.bmkg.go.id/cuaca/perairan/perairan-kulonprogo',
}

/** Prakiraan tujuh hari di halaman detail. */
export default function PrakiraanCuaca({ data: d }: { data: Destinasi }) {
  const { cari, gagal } = useCuaca([d])
  const cuaca = cari(d)
  const pantai = d.kategori === 'pantai'

  return (
    <section aria-labelledby="cuaca" className="mt-10">
      <h2 id="cuaca" className="text-3xl font-extrabold tracking-[-0.03em]">
        Prakiraan cuaca
      </h2>
      {cuaca ? (
        <ol tabIndex={0} aria-label="Prakiraan tujuh hari" className="kotak mt-4 flex snap-x divide-x divide-garis overflow-x-auto">
          {cuaca.hari.slice(0, 7).map((h, i) => {
            const { label, ikon } = artiKode(h.kode)
            return (
              <li key={h.tanggal} className="w-30 shrink-0 grow snap-start px-1.5 py-4 lg:w-0 text-center text-base leading-snug">
                <span className="block font-bold">{i === 0 ? 'Hari ini' : hariSingkat.format(new Date(h.tanggal))}</span>
                <Ikon nama={ikon} className="mx-auto mt-2 size-8" />
                <span className="mt-1 block">{label}</span>
                <span className="mt-1 block text-redup tabular-nums">
                  {Math.round(h.min)}–{Math.round(h.maks)}°C
                </span>
                <span className="block text-redup tabular-nums">Hujan {h.hujan}%</span>
                {h.ombak !== undefined && (
                  <span className={`mt-1 block tabular-nums ${h.ombak >= 2.5 ? 'font-semibold text-awas' : 'text-redup'}`}>
                    Ombak {meter(h.ombak)}
                    <span className="block">({kategoriOmbak(h.ombak)})</span>
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="mt-3 text-redup">{gagal ? 'Prakiraan cuaca tidak bisa dimuat. Cek internet, atau buka BMKG.' : 'Memuat prakiraan…'}</p>
      )}
      <p className="mt-3 max-w-prose text-base text-redup">
        Angka hujan adalah peluang tertinggi sepanjang hari itu.{' '}
        {pantai && 'Tinggi ombak dihitung untuk laut di sekitarnya, bukan di bibir pantai, dan ombak rendah bukan berarti aman berenang. '}
        Sumber: <TautanSumber />. Bandingkan dengan{' '}
        <a
          className="tautan"
          href={(pantai && perairan[d.wilayah]) || 'https://www.bmkg.go.id/cuaca/prakiraan-cuaca'}
          target="_blank"
          rel="noreferrer"
        >
          BMKG
        </a>{' '}
        sebelum berangkat.
      </p>
    </section>
  )
}

export function TautanSumber() {
  return (
    <a className="tautan" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
      Open-Meteo
    </a>
  )
}
