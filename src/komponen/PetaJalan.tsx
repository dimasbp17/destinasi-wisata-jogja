import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef, useState } from 'react'
import { formatKm, type Destinasi } from '../data'
import { dariJalur, dariSvg, type Rute } from '../data/osrm'
import { useBerangkat } from './Berangkat'

export type PropsPetaJalan = {
  data: Destinasi
  rute: Rute | 'memuat' | 'gagal' | null
  /** Dipanggil kalau petak peta tidak bisa dimuat. */
  onGagal: () => void
}

/** Peta OpenStreetMap berisi jalur ke satu tempat. Dimuat terpisah karena Leaflet cukup besar. */
export default function PetaJalan({ data: d, rute, onGagal }: PropsPetaJalan) {
  const { titik, asal } = useBerangkat()
  const wadah = useRef<HTMLDivElement>(null)
  const peta = useRef<L.Map>(null)
  const isi = useRef<L.LayerGroup>(null)
  const [terkunci, setTerkunci] = useState(L.Browser.mobile)

  useEffect(() => {
    const p = L.map(wadah.current!, { zoomControl: false, scrollWheelZoom: false, dragging: !L.Browser.mobile })
    p.attributionControl.setPrefix(false)
    L.control.zoom({ zoomInTitle: 'Perbesar', zoomOutTitle: 'Perkecil' }).addTo(p)
    let termuat = false
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">kontributor OpenStreetMap</a>',
    })
      .on('tileload', () => (termuat = true))
      .on('tileerror', () => !termuat && onGagal())
      .addTo(p)
    isi.current = L.layerGroup().addTo(p)
    peta.current = p

    // Di HP peta baru bisa digeser setelah diketuk, supaya tidak menahan gulir halaman.
    const kunci = (buka: boolean) => {
      p.scrollWheelZoom[buka ? 'enable' : 'disable']()
      if (!L.Browser.mobile) return
      p.dragging[buka ? 'enable' : 'disable']()
      setTerkunci(!buka)
    }
    const diLuar = (e: PointerEvent) => !wadah.current?.contains(e.target as Node) && kunci(false)
    p.on('click', () => kunci(true))
    document.addEventListener('pointerdown', diLuar)
    return () => {
      document.removeEventListener('pointerdown', diLuar)
      p.remove()
    }
  }, [])

  useEffect(() => {
    const p = peta.current!
    const grup = isi.current!
    const mulai = titik ?? dariSvg({ x: 50, y: 30 })
    const garis = titik ? (rute && typeof rute === 'object' ? rute.garis : []) : dariJalur(d.jalur)
    const pasangan = (t: { lat: number; lon: number }): L.LatLngTuple => [t.lat, t.lon]
    // Jalur bawaan disederhanakan dan titik awalnya disamarkan, jadi perbesarannya dibatasi.
    p.setMaxZoom(titik ? 18 : 13)
    grup.clearLayers()
    L.polyline(garis.map(pasangan), { className: 'stroke-aksen', weight: 5, opacity: 0.85, interactive: false }).addTo(grup)
    const tanda = (t: { lat: number; lon: number }, nama: string, warna: string, diAtas: boolean) =>
      L.circleMarker(pasangan(t), { radius: 8, weight: 3, fillOpacity: 1, className: `stroke-white ${warna}`, interactive: false })
        .bindTooltip(nama, { permanent: true, direction: diAtas ? 'top' : 'bottom', offset: [0, diAtas ? -8 : 8], className: 'font-sans font-bold' })
        .addTo(grup)
    const mulaiDiUtara = mulai.lat > d.lat
    tanda(mulai, titik ? 'Titik berangkat' : 'Rewulu Kulon', 'fill-tinta', mulaiDiUtara)
    tanda(d, d.pendek, 'fill-aksen', !mulaiDiUtara)
    p.fitBounds(L.latLngBounds([mulai, d, ...garis].map(pasangan)), { paddingTopLeft: [45, 45], paddingBottomRight: [45, 65], animate: false })
  }, [d, titik, rute])

  return (
    <div className="relative isolate">
      <div
        ref={wadah}
        role="region"
        aria-label={`Peta rute dari ${asal} ke ${d.nama}, ${formatKm(d.km)}`}
        className="h-80 w-full rounded-3xl"
      />
      {terkunci && <p className="mt-2 text-base text-redup">Ketuk peta untuk menggesernya.</p>}
    </div>
  )
}
