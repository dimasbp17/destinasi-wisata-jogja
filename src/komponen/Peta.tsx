import { useNavigate } from 'react-router-dom'
import { formatKm, sebutan, tautan, type Destinasi, type Kategori } from '../data'

const kota = [
  { nama: 'Yogyakarta', x: 114.5, y: 46 },
  { nama: 'Bantul', x: 79, y: 133 },
  { nama: 'Wates', x: -92, y: 103 },
  { nama: 'Imogiri', x: 136, y: 170 },
  { nama: 'Panggang', x: 180, y: 265 },
  { nama: 'Wonosari', x: 352, y: 210 },
  { nama: 'Sleman', x: 105, y: -39 },
  { nama: 'Muntilan', x: 43, y: -174 },
  { nama: 'Magelang', x: -32, y: -279 },
  { nama: 'Gunung Merapi', x: 196, y: -214 },
]

/** Bagian peta yang ditampilkan: kiri, atas, lebar, tinggi, dan skala tulisan. */
const bidang: Record<Kategori | 'semua', { kotak: [number, number, number, number]; skala: number }> = {
  pantai: { kotak: [0, 0, 580, 495], skala: 1 },
  candi: { kotak: [-120, -355, 430, 445], skala: 0.85 },
  alam: { kotak: [-215, -300, 700, 610], skala: 1.2 },
  museum: { kotak: [-85, -200, 465, 370], skala: 0.85 },
  semua: { kotak: [-215, -355, 815, 830], skala: 1.4 },
}

type Props = {
  kategori?: Kategori
  terpilih?: Destinasi
  tampil?: Destinasi[]
}

/** Peta skematis: rute dari Rewulu Kulon dan titik tiap destinasi. */
export default function Peta({ kategori, terpilih, tampil = [] }: Props) {
  const navigate = useNavigate()
  const { kotak, skala: s } = bidang[kategori ?? 'semua']
  const [kiri, atas, lebar, tinggi] = kotak
  const rute = terpilih ? [terpilih] : tampil
  const diPantai = kategori === 'pantai'
  return (
    <svg
      viewBox={kotak.join(' ')}
      role="img"
      aria-label={
        terpilih
          ? `Peta rute dari Rewulu Kulon ke ${terpilih.nama}, ${formatKm(terpilih.km)}`
          : `Peta rute dari Rewulu Kulon ke ${tampil.length} ${kategori ? sebutan[kategori] : 'destinasi'}`
      }
      className="w-full rounded-3xl bg-laut-muda"
    >
      {rute.map((d) => (
        <polyline
          key={d.kategori + d.slug}
          points={d.jalur}
          fill="none"
          strokeWidth={4 * s}
          strokeLinejoin="round"
          className="stroke-rute/80"
        />
      ))}
      {kota
        .filter((k) => k.x > kiri && k.x < kiri + lebar && k.y > atas && k.y < atas + tinggi - 20)
        .map((k) => (
          <g key={k.nama} className="fill-redup">
            <circle cx={k.x} cy={k.y} r={4 * s} />
            <text x={k.x + 8 * s} y={k.y + 5 * s} fontSize={17 * s}>
              {k.nama}
            </text>
          </g>
        ))}
      {tampil.map((d) => (
        <circle
          key={d.kategori + d.slug}
          cx={d.x}
          cy={d.y}
          r={5.5 * s}
          onClick={() => navigate(tautan(d))}
          className="cursor-pointer fill-laut stroke-white hover:fill-rute"
        >
          <title>{`${d.nama}, ${formatKm(d.km)}`}</title>
        </circle>
      ))}
      <circle cx={50} cy={30} r={8 * s} className="fill-tinta" />
      <text
        x={diPantai ? 63 : 50 - 14 * s}
        y={diPantai ? 27 : 30 + 6 * s}
        fontSize={18 * s}
        textAnchor={diPantai ? 'start' : 'end'}
        strokeWidth={5 * s}
        paintOrder="stroke"
        className={`fill-tinta font-bold ${terpilih ? 'stroke-white' : 'stroke-laut-muda'}`}
      >
        Rewulu Kulon
      </text>
      {terpilih && (
        <g className="fill-awas">
          <circle cx={terpilih.x} cy={terpilih.y} r={10 * s} strokeWidth={3} className="stroke-white" />
          <text
            x={terpilih.x}
            y={terpilih.y + 32 * s}
            fontSize={20 * s}
            textAnchor={terpilih.x > kiri + lebar * 0.8 ? 'end' : terpilih.x < kiri + lebar * 0.2 ? 'start' : 'middle'}
            className="font-bold"
          >
            {terpilih.pendek}
          </text>
        </g>
      )}
    </svg>
  )
}
