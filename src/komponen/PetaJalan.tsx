import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { namaJarak, type Destinasi } from '../data'
import type { Rute } from '../data/osrm'
import { useBerangkat } from './Berangkat'
import { buatPeta } from './petaDasar'

export type PropsPetaJalan = {
  data: Destinasi
  rute: Rute | 'memuat' | 'gagal' | null
  /** Dipanggil kalau petak peta tidak bisa dimuat. */
  onGagal: () => void
}

/** Peta OpenStreetMap berisi jalur ke satu tempat. Dimuat terpisah karena Leaflet cukup besar. */
export default function PetaJalan({ data: d, rute, onGagal }: PropsPetaJalan) {
  const { titik } = useBerangkat()
  const wadah = useRef<HTMLDivElement>(null)
  const peta = useRef<L.Map>(null)
  const isi = useRef<L.LayerGroup>(null)
  const [terkunci, setTerkunci] = useState(L.Browser.mobile)

  useEffect(() => {
    const p = buatPeta(wadah.current!, onGagal, { dragging: !L.Browser.mobile })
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
    const garis = titik && rute && typeof rute === 'object' ? rute.garis : []
    const pasangan = (t: { lat: number; lon: number }): L.LatLngTuple => [t.lat, t.lon]
    grup.clearLayers()
    L.polyline(garis.map(pasangan), { className: 'stroke-aksen', weight: 5, opacity: 0.85, interactive: false }).addTo(grup)
    const tanda = (t: { lat: number; lon: number }, nama: string, warna: string, diAtas: boolean) =>
      L.circleMarker(pasangan(t), { radius: 8, weight: 3, fillOpacity: 1, className: `stroke-white ${warna}`, interactive: false })
        .bindTooltip(nama, { permanent: true, direction: diAtas ? 'top' : 'bottom', offset: [0, diAtas ? -8 : 8], className: 'font-sans font-bold' })
        .addTo(grup)
    const mulaiDiUtara = !!titik && titik.lat > d.lat
    if (titik) tanda(titik, 'Titik berangkat', 'fill-tinta', mulaiDiUtara)
    tanda(d, d.pendek, 'fill-aksen', !mulaiDiUtara)
    if (!titik) p.setView(pasangan(d), 13, { animate: false })
    else p.fitBounds(L.latLngBounds([titik, d, ...garis].map(pasangan)), { paddingTopLeft: [45, 45], paddingBottomRight: [45, 65], animate: false })
  }, [d, titik, rute])

  return (
    <div className="relative isolate">
      <div
        ref={wadah}
        role="region"
        aria-label={`Peta ${titik ? 'rute ke ' : ''}${namaJarak(d)}`}
        className="h-56 w-full"
      />
      {terkunci && <p className="pointer-events-none absolute top-2.5 right-2.5 z-1000 rounded-full bg-white/90 px-3 py-1 text-sm">Ketuk untuk menggeser</p>}
    </div>
  )
}
