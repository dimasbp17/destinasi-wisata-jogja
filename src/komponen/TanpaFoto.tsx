import type { Kategori } from '../data'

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
}

/** Pengganti foto pada kartu bila belum ada foto berlisensi bebas. */
export default function TanpaFoto({ kategori }: { kategori: Kategori }) {
  return (
    <span className="relative block size-full">
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="size-full">
        <circle cx={310} cy={82} r={26} className="fill-white" />
        <path d={bentuk[kategori].belakang} className="fill-langit/50" />
        <path d={bentuk[kategori].depan} fillRule="evenodd" className="fill-langit" />
      </svg>
      <span className="absolute top-4 right-4 text-sm text-redup">Belum ada foto</span>
    </span>
  )
}
