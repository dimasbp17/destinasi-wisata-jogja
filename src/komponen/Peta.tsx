import { useId, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { keSvg, namaBawaan, titikBawaan, type Rute } from '../data/osrm'
import { useBerangkat } from './Berangkat'
import Ikon from './Ikon'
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
  pantai: { kotak: [-250, -5, 860, 500], skala: 1.3 },
  candi: { kotak: [-120, -355, 430, 445], skala: 0.85 },
  alam: { kotak: [-215, -300, 700, 610], skala: 1.2 },
  museum: { kotak: [-85, -200, 465, 370], skala: 0.85 },
  kota: { kotak: [-25, -5, 270, 205], skala: 0.5 },
  rekreasi: { kotak: [-60, -210, 560, 560], skala: 1 },
  kuliner: { kotak: [-120, -210, 620, 560], skala: 1 },
  semua: { kotak: [-215, -355, 815, 830], skala: 1.4 },
}

type Props = {
  kategori?: Kategori
  terpilih?: Destinasi
  tampil?: Destinasi[]
  /** Hasil `useRute` untuk `terpilih`, dipakai kalau titik berangkat diganti. */
  rute?: Rute | 'memuat' | 'gagal' | null
}

type Posisi = { x: number; y: number }
type Bidang = (typeof bidang)['semua']

/** Melebarkan peta supaya semua titik terlihat, asal tidak lebih dari dua kali ukuran semula. */
function lebarkan({ kotak, skala }: Bidang, titik: Posisi[]): Bidang | null {
  const [kiri, atas, lebar, tinggi] = kotak
  const tepi = 40 * skala
  const x = titik.map((t) => t.x)
  const y = titik.map((t) => t.y)
  const [x1, y1] = [Math.min(kiri, ...x.map((n) => n - tepi)), Math.min(atas, ...y.map((n) => n - tepi))]
  const l = Math.max(kiri + lebar, ...x.map((n) => n + tepi)) - x1
  const t = Math.max(atas + tinggi, ...y.map((n) => n + tepi)) - y1
  const kali = Math.max(l / lebar, t / tinggi)
  return kali > 2 ? null : { kotak: [x1, y1, l, t], skala: skala * kali }
}

/** Peta yang pas dengan jalurnya, untuk titik berangkat yang jauh dari Jogja. */
function paskan({ kotak, skala }: Bidang, titik: Posisi[]): Bidang {
  const x = titik.map((t) => t.x)
  const y = titik.map((t) => t.y)
  const [x1, x2, y1, y2] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]
  const lebar = Math.max(x2 - x1, y2 - y1) * 1.25
  const tinggi = Math.max((y2 - y1) * 1.3, lebar * 0.7)
  return {
    kotak: [(x1 + x2 - lebar) / 2, (y1 + y2 - tinggi) / 2, lebar, tinggi],
    skala: (skala * lebar) / kotak[2],
  }
}

/** Membuang nama kota yang akan bertumpuk. Yogyakarta ada di urutan pertama, jadi didahulukan. */
function renggangkan(s: number, terisi: Posisi[]) {
  const tampil: typeof kota = []
  for (const k of kota)
    if ([...terisi, ...tampil].every((t) => Math.abs(t.x - k.x) > 130 * s || Math.abs(t.y - k.y) > 45 * s)) tampil.push(k)
  return tampil
}

/** Peta skematis: titik berangkat, rute, dan titik tiap destinasi. Garis untuk titik pilihan hanya ada di halaman detail. */
export default function Peta({ kategori, terpilih, tampil = [], rute: hasilRute }: Props) {
  const id = useId()
  const [aktif, setAktif] = useState<string>()
  const { titik, asal } = useBerangkat()
  const mulai = keSvg(titik ?? titikBawaan)
  const dasar = bidang[kategori ?? 'semua']
  const garis = titik && terpilih && typeof hasilRute === 'object' ? hasilRute?.jalur : undefined
  const titikJalur = (garis?.split(' ') ?? []).map((t) => {
    const [x, y] = t.split(',').map(Number)
    return { x, y }
  })
  const isi = terpilih ? [mulai, terpilih, ...titikJalur] : [mulai]
  const muat = titik ? lebarkan(dasar, isi) : dasar
  const { kotak, skala: s } = muat ?? (terpilih ? paskan(dasar, isi) : dasar)
  const kotaTampil = !muat && terpilih ? renggangkan(s, [mulai, terpilih]) : kota
  const [kiri, atas, lebar, tinggi] = kotak
  const tujuan = terpilih ? [terpilih] : tampil
  const jalur = titik
    ? garis
      ? [{ id: 'pilihan', titik: garis }]
      : []
    : tujuan.map((d) => ({ id: d.kategori + d.slug, titik: d.jalur }))
  // Label di kiri titik, kecuali kalau terlalu dekat dengan tepi kiri.
  const kanan = titik ? mulai.x < kiri + lebar * 0.4 : kategori === 'pantai'
  const kunciDari = (d: Destinasi) => `${d.kategori}-${d.slug}`
  const dipilih = tampil.find((d) => kunciDari(d) === aktif)

  // Titiknya kecil dan rapat, jadi yang dipilih adalah titik terdekat dari ketukan.
  const saatKlik = (e: MouseEvent<SVGSVGElement>) => {
    const matriks = e.currentTarget.getScreenCTM()
    if (!matriks || !tampil.length) return
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matriks.inverse())
    const jarak = (d: Destinasi) => Math.hypot(d.x - p.x, d.y - p.y)
    const dekat = tampil.reduce((a, b) => (jarak(b) < jarak(a) ? b : a))
    setAktif(jarak(dekat) * matriks.a < 32 ? kunciDari(dekat) : undefined)
  }

  const saatTombol = (e: KeyboardEvent) => {
    const langkah = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!langkah || !tampil.length) return
    e.preventDefault()
    const i = dipilih ? tampil.indexOf(dipilih) + langkah : 0
    setAktif(kunciDari(tampil[Math.max(0, Math.min(i, tampil.length - 1))]))
  }

  const bisaDipilih = !terpilih && tampil.length > 0

  return (
    <>
      <svg
        viewBox={kotak.join(' ')}
        role={bisaDipilih ? 'listbox' : 'img'}
        tabIndex={bisaDipilih ? 0 : undefined}
        aria-activedescendant={dipilih && `${id}-${aktif}`}
        onClick={bisaDipilih ? saatKlik : undefined}
        onKeyDown={bisaDipilih ? saatTombol : undefined}
        aria-label={
          terpilih
            ? `Peta rute dari ${asal} ke ${terpilih.nama}, ${formatKm(terpilih.km)}`
            : `Peta ${titik ? 'letak' : 'rute dari'} ${asal}${titik ? ' dan' : ' ke'} ${tampil.length} ${kategori ? sebutan[kategori] : 'destinasi'}`
        }
        className={`w-full rounded-3xl bg-kabut ${bisaDipilih ? 'cursor-pointer outline-aksen focus:outline-none focus-visible:outline-3 focus-visible:outline-solid' : ''}`}
      >
        {jalur.map((j) => (
          <polyline
            key={j.id}
            points={j.titik}
            fill="none"
            strokeWidth={4 * s}
            strokeLinejoin="round"
            className="stroke-aksen/80"
          />
        ))}
        {kotaTampil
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
            id={`${id}-${kunciDari(d)}`}
            role="option"
            aria-selected={d === dipilih}
            aria-label={`${d.nama}, ${formatKm(d.km)}`}
            cx={d.x}
            cy={d.y}
            r={5.5 * s}
            className="fill-aksen stroke-white"
          >
            <title>{`${d.nama}, ${formatKm(d.km)}`}</title>
          </circle>
        ))}
        {dipilih && <circle cx={dipilih.x} cy={dipilih.y} r={11 * s} strokeWidth={4 * s} className="fill-aksen stroke-tinta" />}
        <circle cx={mulai.x} cy={mulai.y} r={8 * s} className="fill-tinta" />
        <text
          x={mulai.x + (kanan ? 13 : -14) * s}
          y={mulai.y + (kanan ? -3 : 6) * s}
          fontSize={18 * s}
          textAnchor={kanan ? 'start' : 'end'}
          strokeWidth={5 * s}
          paintOrder="stroke"
          className={`fill-tinta font-bold ${terpilih ? 'stroke-white' : 'stroke-kabut'}`}
        >
          {titik ? 'Titik berangkat' : namaBawaan}
        </text>
        {terpilih && (
          <g className="fill-aksen">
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
      {bisaDipilih && (
        <p className="mt-2 text-base" aria-live="polite">
          {dipilih ? (
            <Link to={tautan(dipilih)} className="tautan inline-flex min-h-11 items-center gap-1.5 font-semibold">
              <Ikon nama="pin" />
              Buka {dipilih.nama}, {formatKm(dipilih.km)}
            </Link>
          ) : (
            <span className="text-redup">Pilih titik untuk melihat nama tempatnya.</span>
          )}
        </p>
      )}
      {!muat && !terpilih && <p className="mt-2 text-base text-redup">Titik berangkatmu di luar peta ini.</p>}
    </>
  )
}
