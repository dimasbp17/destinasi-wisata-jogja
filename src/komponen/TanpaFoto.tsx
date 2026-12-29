import { useState } from 'react'
import { urlSatelit, type Destinasi, type Kategori } from '../data'
import Ikon from './Ikon'

const bentuk: Record<Kategori, { belakang: string; depan: string }> = {
  pantai: {
    belakang: 'M0 190 Q50 172 100 190 T200 190 T300 190 T400 190 V300 H0Z',
    depan: 'M0 232 Q50 212 100 232 T200 232 T300 232 T400 232 V300 H0Z',
  },
  candi: {
    belakang: 'M60 300V222h18v-26h14v-24h12v-22l8-22 8 22v22h12v24h14v26h18v78Z M236 300V222h18v-26h14v-24h12v-22l8-22 8 22v22h12v24h14v26h18v78Z',
    depan: 'M128 300V206h20v-32h16v-30h14v-28l22-40 22 40v28h14v30h16v32h20v94Z',
  },
  alam: {
    belakang: 'M0 250 L120 120 L200 205 L280 95 L400 235 V300 H0Z',
    depan: 'M0 275 L90 205 L190 270 L300 190 L400 265 V300 H0Z',
  },
  museum: {
    belakang: 'M20 300V190h360v110Z',
    depan: 'M90 300V286h16V196H90v-16l110-62 110 62v16h-16v90h16v14Z M134 196v90h22v-90Z M189 196v90h22v-90Z M244 196v90h22v-90Z',
  },
  kota: {
    belakang: 'M0 300V226l50-34 50 34v-20l60-40 60 40v20l50-34 50 34v-14l40-26 40 26v88Z',
    depan: 'M130 300v-22h22v-24h20V160h-8v-12h14l22-92 22 92h14v12h-8v94h20v24h22v22Z',
  },
  kuliner: {
    belakang: 'M0 300V236h400v64Z',
    depan:
      'M96 170h208a104 92 0 0 1-66 86v14h-76v-14a104 92 0 0 1-66-86Z M150 150q-14-18 0-36t0-36h12q14 18 0 36t0 36Z M196 150q-14-18 0-36t0-36h12q14 18 0 36t0 36Z M242 150q-14-18 0-36t0-36h12q14 18 0 36t0 36Z',
  },
  'oleh-oleh': {
    belakang: 'M0 300V236h400v64Z',
    depan: 'M118 132h164l16 148H102Z M158 132v-18a42 42 0 0 1 84 0v18h-14v-18a28 28 0 0 0-56 0v18Z',
  },
  rekreasi: {
    belakang: 'M0 300V248q50-30 100 0t100 0 100 0 100 0v52Z',
    depan: 'M200 64a86 86 0 1 0 .1 0Z M200 74a76 76 0 1 0 .1 0Z M195 72h10v156h-10Z M122 145h156v10H122Z M196 150h8l52 150h-14L200 180l-42 120h-14Z',
  },
}

type Props = {
  data: Destinasi
  /** Untuk gambar kecil. `hp` hanya di layar kecil. */
  ringkas?: boolean | 'hp'
  /** Untuk pembuka halaman detail: langsung dimuat, dan labelnya di bawah supaya tidak tertutup menu. */
  utama?: boolean
}

/** Pengganti foto: citra satelit lokasinya, atau ilustrasi kalau berkas citranya belum dibuat. */
export default function TanpaFoto({ data: d, ringkas = false, utama = false }: Props) {
  const [gagal, setGagal] = useState(false)
  if (gagal)
    return (
      <span className="relative block size-full">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="size-full">
          <circle cx={310} cy={82} r={26} className="fill-white" />
          <path d={bentuk[d.kategori].belakang} className="fill-langit/50" />
          <path d={bentuk[d.kategori].depan} fillRule="evenodd" className="fill-langit" />
        </svg>
        <span className="absolute top-4 right-4 text-sm text-redup">Belum ada foto</span>
      </span>
    )
  return (
    <span className="relative block size-full">
      <img
        src={urlSatelit(d)}
        alt=""
        width={640}
        height={480}
        loading={utama ? 'eager' : 'lazy'}
        onError={() => setGagal(true)}
        className="absolute inset-0 size-full object-cover"
      />
      <Ikon nama="pin" className="absolute top-1/2 left-1/2 size-9 -translate-x-1/2 -translate-y-[88%] fill-aksen! text-white" />
      <span
        className={`absolute rounded-full bg-tinta/80 px-2.5 py-0.5 text-sm text-white ${
          utama
            ? 'right-3 bottom-3'
            : ringkas === 'hp'
              ? 'max-sm:top-1.5 max-sm:left-1.5 sm:top-3 sm:right-3'
              : ringkas
                ? 'top-1.5 left-1.5'
                : 'top-3 right-3'
        }`}
      >
        {ringkas === 'hp' ? (
          <>
            <span className="sm:hidden">Satelit</span>
            <span className="max-sm:hidden">Citra satelit 2016</span>
          </>
        ) : ringkas ? (
          'Satelit'
        ) : (
          'Citra satelit 2016'
        )}
      </span>
    </span>
  )
}
