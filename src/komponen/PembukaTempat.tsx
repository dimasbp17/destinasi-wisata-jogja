import type { ReactNode } from 'react'
import { labelContoh, urlFoto, urlLisensi, type Destinasi, type Foto } from '../data'
import Ikon from './Ikon'
import TanpaFoto from './TanpaFoto'

/** Foto mendatar yang tidak pecah kalau dibentangkan selebar layar. */
export const cukupLebar = (f: Foto) => f.lebar >= 1200 && f.lebar > f.tinggi

/** Foto pembuka: yang pertama cukup lebar untuk selayar penuh, atau foto pertama kalau tidak ada. */
export const fotoPembuka = (d: Destinasi): Foto | undefined => d.foto.find(cukupLebar) ?? d.foto[0]

export const altFoto = (d: Destinasi, f: Foto) => `${f.contoh ? labelContoh(d) : d.nama}: ${f.judul}`

/** Nama foto, pembuat, dan lisensinya. `tautan` adalah kelas tautannya, supaya terbaca di latar terang maupun gelap. */
export function KreditFoto({ data: d, foto: f, tautan = 'tautan' }: { data: Destinasi; foto: Foto; tautan?: string }) {
  return (
    <>
      {f.contoh && `${labelContoh(d)}, bukan foto dari tempat ini. `}
      Foto:{' '}
      <a className={tautan} href={f.url} target="_blank" rel="noreferrer">
        {f.judul}
      </a>
      , {f.pembuat},{' '}
      {urlLisensi(f.lisensi) ? (
        <a className={tautan} href={urlLisensi(f.lisensi)} target="_blank" rel="license noreferrer">
          {f.lisensi}
        </a>
      ) : (
        'domain publik'
      )}
      . Diperkecil dan dipotong{f.lisensi.includes('SA') && ', dengan lisensi yang sama'}.
    </>
  )
}

const garisBawah = 'underline underline-offset-3'

/**
 * Pembuka halaman detail. Foto yang lebar tampil selayar penuh. Foto tegak, foto kecil, dan citra satelit
 * hanya mengisi separuh layar di desktop, supaya tidak pecah atau terpotong terlalu banyak.
 */
export default function PembukaTempat({ data: d, children }: { data: Destinasi; children: ReactNode }) {
  const foto = fotoPembuka(d)
  const belah = !foto || !cukupLebar(foto)
  return (
    <header
      className={`relative isolate flex flex-col justify-end overflow-hidden bg-tinta text-white ${foto ? 'min-h-[min(82svh,38rem)]' : ''} ${
        belah ? 'lg:min-h-[min(80svh,40rem)]' : 'lg:min-h-[min(86svh,48rem)]'
      }`}
    >
      <div className={`-z-10 ${foto ? 'absolute inset-0' : 'relative h-72 sm:h-96 lg:absolute lg:inset-0 lg:h-auto'} ${belah ? 'lg:left-1/2' : ''}`}>
        {foto ? (
          <img
            src={urlFoto(foto.file)}
            alt={altFoto(d, foto)}
            width={foto.lebar}
            height={foto.tinggi}
            fetchPriority="high"
            className="mengendap size-full object-cover"
          />
        ) : (
          <TanpaFoto data={d} utama />
        )}
      </div>
      <div className="tirai-atas" />
      <div className={`${foto ? 'tirai' : 'pt-6'} ${belah ? 'lg:w-1/2 lg:bg-none lg:pr-10 lg:pl-[max(1.5rem,calc(50%-34.5rem))]' : ''}`}>
        <div className={`pb-5 ${belah ? 'px-4 sm:px-6 lg:px-0' : 'wadah'}`}>
          {children}
          <h1
            className={`mt-3 max-w-4xl text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.035em] wrap-break-word text-white sm:text-6xl ${belah ? '' : 'lg:text-[5.5rem]'}`}
          >
            {d.nama}
          </h1>
          <p className="mt-4 flex max-w-2xl items-start gap-2 text-lg leading-snug">
            <Ikon nama="pin" className="mt-0.5 size-5" />
            {d.alamat}
          </p>
          <p className="mt-6 max-w-prose text-sm lg:mt-8">
            {foto ? (
              <KreditFoto data={d} foto={foto} tautan={garisBawah} />
            ) : (
              <>
                Belum ada foto berlisensi bebas untuk tempat ini, jadi yang tampil citra satelit tahun 2016. Keadaannya bisa sudah berubah.{' '}
                <a className={garisBawah} href={d.fotoMaps} target="_blank" rel="noreferrer">
                  Lihat foto pengunjung di Google Maps
                </a>
                . Citra:{' '}
                <a className={garisBawah} href="https://cloudless.eox.at" target="_blank" rel="noreferrer">
                  EOxCloudless
                </a>{' '}
                oleh EOX IT Services GmbH (memuat data Copernicus Sentinel 2016 yang diubah), CC BY 4.0, dicerahkan.
              </>
            )}
          </p>
        </div>
      </div>
    </header>
  )
}
