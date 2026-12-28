import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatKm, namaKategori, tautan, urlFoto, type Destinasi } from '../data'
import { dariSvg, kunci } from '../data/osrm'
import { useBerangkat } from './Berangkat'
import Ikon from './Ikon'
import { buatPeta } from './petaDasar'
import { TombolRencana } from './Rencana'
import StatusMobil from './StatusMobil'
import TanpaFoto from './TanpaFoto'

export type PropsPetaDaftar = {
  tampil: Destinasi[]
  tampilKategori: boolean
  /** Dipanggil kalau petak peta tidak bisa dimuat. */
  onGagal: () => void
}

const zoomMaks = 18
/** Titik yang lebih dekat dari ini, dalam piksel, digabung jadi satu angka. */
const jarakGabung = 46

// Posisi terakhir, supaya peta tidak kembali ke awal setelah membuka halaman detail.
let terakhir: { isi: string; pusat: L.LatLng; zoom: number; aktif?: string } | undefined

function kelompokkan(p: L.Map, tempat: Destinasi[]) {
  const batas = p.getZoom() >= zoomMaks ? 0 : jarakGabung
  const hasil: { pusat: L.Point; anggota: Destinasi[] }[] = []
  for (const d of tempat) {
    const pusat = p.project([d.lat, d.lon])
    const dekat = hasil.find((k) => k.pusat.distanceTo(pusat) < batas)
    if (dekat) dekat.anggota.push(d)
    else hasil.push({ pusat, anggota: [d] })
  }
  return hasil.map((k) => k.anggota)
}

const ikon = (html: string, ukuran: number) => L.divIcon({ html, className: 'rounded-full', iconSize: [ukuran, ukuran] })
const titikBiasa = '<span class="m-auto block size-full rounded-full border-[7px] border-transparent bg-aksen bg-clip-padding"></span>'
const titikAktif = '<span class="block size-full rounded-full border-4 border-tinta bg-aksen ring-3 ring-white"></span>'
const titikMulai = '<span class="block size-full rounded-full border-3 border-white bg-tinta"></span>'
const angka = (n: number) =>
  `<span class="grid size-full place-items-center rounded-full border-2 border-white bg-aksen font-sans text-base font-bold text-white">${n}</span>`

/** Peta OpenStreetMap berisi semua hasil saringan. Titik yang berdekatan digabung dan terpecah saat diperbesar. */
export default function PetaDaftar({ tampil, tampilKategori, onGagal }: PropsPetaDaftar) {
  const { titik } = useBerangkat()
  const wadah = useRef<HTMLDivElement>(null)
  const peta = useRef<L.Map>(null)
  const grup = useRef<L.LayerGroup>(null)
  const isi = tampil.map(kunci).join()
  const [aktif, setAktif] = useState(terakhir?.isi === isi ? terakhir.aktif : undefined)
  const [zoom, setZoom] = useState<number>()
  const dipilih = tampil.find((d) => kunci(d) === aktif)

  useEffect(() => {
    const p = buatPeta(wadah.current!, onGagal, { maxZoom: zoomMaks })
    grup.current = L.layerGroup().addTo(p)
    peta.current = p
    p.on('zoomend', () => setZoom(p.getZoom()))
    p.on('click', () => {
      setAktif(undefined)
      p.scrollWheelZoom.enable()
    })
    // Roda tetikus baru memperbesar setelah peta diklik, supaya tidak menahan gulir halaman.
    const diLuar = (e: PointerEvent) => !wadah.current?.contains(e.target as Node) && p.scrollWheelZoom.disable()
    document.addEventListener('pointerdown', diLuar)
    return () => {
      document.removeEventListener('pointerdown', diLuar)
      p.remove()
    }
  }, [])

  // Peta menyesuaikan diri setiap kali saringannya berubah.
  useEffect(() => {
    const p = peta.current!
    if (terakhir?.isi === isi) p.setView(terakhir.pusat, terakhir.zoom, { animate: false })
    else
      p.fitBounds(L.latLngBounds(tampil.map((d) => [d.lat, d.lon])), { padding: [14, 28], maxZoom: 13, animate: false })
    setZoom(p.getZoom())
  }, [isi])

  useEffect(() => {
    const p = peta.current!
    const simpan = () => (terakhir = { isi, pusat: p.getCenter(), zoom: p.getZoom(), aktif })
    simpan()
    p.on('moveend', simpan)
    return () => void p.off('moveend', simpan)
  }, [isi, aktif])

  useEffect(() => {
    const p = peta.current!
    const g = grup.current!
    if (zoom === undefined) return
    const berfokus = document.activeElement?.classList.contains('leaflet-marker-icon')
    g.clearLayers()

    const mulai = titik ?? dariSvg({ x: 50, y: 30 })
    // Titik bawaan disamarkan, jadi tidak ditampilkan saat peta diperbesar.
    if (titik || zoom <= 13)
      L.marker([mulai.lat, mulai.lon], { icon: ikon(titikMulai, 20), interactive: false, keyboard: false, zIndexOffset: 500 })
        .bindTooltip(titik ? 'Titik berangkat' : 'Rewulu Kulon', {
          permanent: true,
          direction: 'top',
          offset: [0, -8],
          className: 'font-sans font-bold',
        })
        .addTo(g)

    const tambah = (di: L.LatLngExpression, i: L.DivIcon, nama: string, saatKlik: () => void, depan = 0) => {
      const m = L.marker(di, { icon: i, zIndexOffset: depan }).on('click', saatKlik).addTo(g)
      m.getElement()?.setAttribute('aria-label', nama)
      return m
    }

    for (const anggota of kelompokkan(p, tampil.filter((d) => d !== dipilih))) {
      const [d] = anggota
      if (anggota.length === 1) {
        tambah([d.lat, d.lon], ikon(titikBiasa, 32), `${d.nama}, ${formatKm(d.km)}`, () => setAktif(kunci(d))).bindTooltip(
          d.pendek,
          { direction: 'top', offset: [0, -8], className: 'font-sans font-bold' },
        )
      } else {
        const batas = L.latLngBounds(anggota.map((a) => [a.lat, a.lon]))
        const ukuran = anggota.length > 9 ? 44 : 36
        tambah(batas.getCenter(), ikon(angka(anggota.length), ukuran), `${anggota.length} tempat, perbesar`, () =>
          p.fitBounds(batas, { padding: [60, 60] }),
        )
      }
    }

    if (dipilih) {
      const m = tambah([dipilih.lat, dipilih.lon], ikon(titikAktif, 28), `${dipilih.nama}, dipilih`, () => setAktif(undefined), 1000)
      if (berfokus) m.getElement()?.focus({ preventScroll: true })
    }
  }, [tampil, dipilih, zoom, titik])

  // Titik yang dipilih digeser kalau tertutup kartunya.
  useEffect(() => {
    if (dipilih)
      peta.current!.panInside([dipilih.lat, dipilih.lon], { paddingTopLeft: [60, 40], paddingBottomRight: [40, 220] })
  }, [dipilih])

  return (
    <div className="relative isolate">
      <div ref={wadah} role="region" aria-label={`Peta ${tampil.length} tempat`} className="h-[max(26rem,72svh)] w-full rounded-3xl" />
      <div aria-live="polite">
        {dipilih && (
          <div className="absolute inset-x-3 bottom-8 z-1000 rounded-2xl bg-white shadow-lg sm:right-auto sm:w-96">
            <Link to={tautan(dipilih)} className="group flex gap-4 rounded-2xl p-3">
              <span className="relative block h-32 w-28 shrink-0 overflow-hidden rounded-xl bg-kabut">
                {dipilih.foto[0] ? (
                  <img src={urlFoto(dipilih.foto[0].file, true)} alt="" className="size-full object-cover" />
                ) : (
                  <TanpaFoto key={kunci(dipilih)} data={dipilih} ringkas />
                )}
              </span>
              <span className="min-w-0 flex-1 text-base leading-snug">
                <span className="block pr-9 text-redup tabular-nums">
                  <span className="font-bold text-aksen">{formatKm(dipilih.km)}</span> ± {dipilih.menit} menit
                </span>
                <span className="mt-1 line-clamp-2 font-judul text-lg leading-tight font-bold underline-offset-4 group-hover:underline">
                  {dipilih.nama}
                </span>
                <span className="mt-1 block truncate text-redup">
                  {[tampilKategori && namaKategori[dipilih.kategori], dipilih.wilayah].filter(Boolean).join(', ')}
                </span>
                {dipilih.tutup || dipilih.peringatan ? (
                  <span className="mt-1 line-clamp-2 text-sm font-semibold text-awas">{dipilih.tutup ?? dipilih.peringatan}</span>
                ) : (
                  <span className="mt-1 block">
                    <StatusMobil level={dipilih.mobil.level} />
                  </span>
                )}
              </span>
            </Link>
            <TombolRencana data={dipilih} className="absolute bottom-4.5 left-4.5" />
            <button
              type="button"
              aria-label="Tutup kartu"
              onClick={() => setAktif(undefined)}
              className="absolute top-0 right-0 grid size-11 cursor-pointer place-items-center rounded-full text-redup hover:text-tinta"
            >
              <Ikon nama="tutup" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
