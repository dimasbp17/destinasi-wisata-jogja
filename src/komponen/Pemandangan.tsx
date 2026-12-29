import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { formatKm, tautan, type Kategori } from '../data'
import { useBerangkat } from './Berangkat'

/** Siluet simetris dari pasangan [tinggi, setengah lebar], digambar dari tanah ke puncak. */
function siluet(tengah: number, profil: [y: number, lebar: number][]) {
  const kanan = profil.map(([y, l]) => `${tengah + l},${y}`)
  const kiri = profil.map(([y, l]) => `${tengah - l},${y}`).reverse()
  return `M${[...kanan, ...kiri].join('L')}Z`
}

const candi: [number, number][] = [
  ...([[170, 48], [160, 48], [160, 41], [150, 41], [150, 31], [122, 31], [122, 36], [115, 36], [115, 25], [101, 25]] as [number, number][]),
  ...([[101, 29], [95, 29], [95, 19], [83, 19], [83, 22], [78, 22], [78, 13], [66, 13], [66, 15], [62, 15], [62, 7], [50, 7], [44, 3], [30, 0]] as [number, number][]),
]
const tugu: [number, number][] = [
  ...([[170, 40], [163, 40], [163, 30], [154, 30], [154, 19], [122, 19], [122, 24], [116, 24], [116, 14], [106, 14], [100, 9]] as [number, number][]),
  ...([[56, 7], [56, 12], [50, 12], [50, 7], [44, 6], [22, 0]] as [number, number][]),
]
const daun = ['c-10,-14 -26,-14 -36,-2 c12,-5 24,-4 36,2', 'c-6,-18 -20,-26 -32,-22 c14,2 24,10 32,22', 'c4,-18 16,-28 30,-26 c-12,4 -22,12 -30,26', 'c10,-14 26,-14 36,-2 c-12,-5 -24,-4 -36,2']

/** Dari utara ke selatan. Tanahnya di y = 170, menyambung dengan bagian gelap di bawahnya. */
const tempat: { kategori: Kategori; slug: string; nama: string; gambar: ReactNode }[] = [
  {
    kategori: 'alam',
    slug: 'kaliadem',
    nama: 'Lereng Merapi',
    gambar: (
      <>
        <path d="M118 38c-8-9 4-14 0-23 10 3 13-9 24-7 9 2 8 10 18 9 11-1 17 7 11 13-7 7-19 1-27 6-9 5-15 8-26 2Z" className="fill-langit" />
        <path d="M-70 170C20 162 66 122 96 54l9-10 8 6 10-8 9 11C163 122 214 160 310 170Z" />
      </>
    ),
  },
  {
    kategori: 'candi',
    slug: 'prambanan',
    nama: 'Prambanan',
    gambar: (
      <>
        <path d={siluet(120, candi)} />
        <path d={siluet(120, candi)} transform="translate(-34 68) scale(.6)" />
        <path d={siluet(120, candi)} transform="translate(130 68) scale(.6)" />
      </>
    ),
  },
  { kategori: 'kota', slug: 'tugu-jogja', nama: 'Tugu Jogja', gambar: <path d={siluet(120, tugu)} /> },
  {
    kategori: 'museum',
    slug: 'keraton',
    nama: 'Keraton',
    gambar: (
      <path d="M20 170v-8h200v8Z M12 130 66 108 92 74h56l26 34 54 22v5H12Z M30 135h6v27h-6Z M66 135h6v27h-6Z M100 135h6v27h-6Z M134 135h6v27h-6Z M168 135h6v27h-6Z M204 135h6v27h-6Z M94 74l-6-6h6l4 3h44l4-3h6l-6 6Z" />
    ),
  },
  {
    kategori: 'pantai',
    slug: 'parangtritis',
    nama: 'Parangtritis',
    gambar: (
      <>
        <path d="M114.7 168A42 42 0 1 1 177.300 168Z" className="fill-aksen" />
        <path d="M-10 170c20-2 40-10 66-8 12 1 16-8 28-8s14 8 28 8 14-8 28-8 14 8 28 8 14-8 28-8 14 8 28 8 16 8 40 8Z" />
        <path d="M40 164c4-34 2-62-6-92l5-1c9 30 12 60 9 93Z" />
        {daun.map((d) => (
          <path key={d} d={`M36 74${d}Z`} />
        ))}
      </>
    ),
  },
]

/** Pemandangan Jogja di atas menu bawah. Tiap gambar membuka halaman tempatnya. Di Beranda langitnya foto dari bagian penutup. */
export default function Pemandangan() {
  const { cari } = useBerangkat()
  const diBeranda = useLocation().pathname === '/'
  return (
    <nav aria-label="Dari Merapi sampai laut selatan" className={`relative isolate overflow-hidden ${diBeranda ? '' : 'bg-kabut'}`}>
      {/* Tanah gelap selebar layar di belakang nama tempat. */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-20 bg-tinta" />
      <ul className="deret lg:grid lg:grid-cols-5 lg:overflow-visible">
        {tempat.map(({ kategori, slug, nama, gambar }) => {
          const d = cari(kategori, slug)!
          return (
            <li key={slug} className="w-36 shrink-0 sm:w-44 snap-start lg:w-auto">
              <Link to={tautan(d)} className="group block text-center text-white -outline-offset-4">
                <span className="block pt-10">
                  <svg viewBox="0 0 240 170" aria-hidden="true" className="-mb-px block w-full overflow-visible fill-tinta">
                    {gambar}
                  </svg>
                </span>
                <span className="relative block h-20 pt-4">
                  <span className="block font-judul text-lg leading-tight font-bold underline-offset-4 group-hover:underline">{nama}</span>
                  <span className="block text-base text-langit tabular-nums">{d.km === undefined ? d.wilayah : formatKm(d.km)}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
