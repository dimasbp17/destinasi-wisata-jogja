import L from 'leaflet'
import { useEffect, useRef } from 'react'
import type { Destinasi } from '../data'
import type { Titik } from '../data/osrm'
import { buatPeta } from './petaDasar'

type Props = {
  mulai: Titik | null
  tempat: Destinasi[]
  /** Satu garis per hari. */
  garis: Titik[][]
}

const ikon = (html: string, ukuran: number) => L.divIcon({ html, className: 'rounded-full', iconSize: [ukuran, ukuran] })

/** Peta OpenStreetMap berisi urutan tempat dalam rencana dan jalurnya. */
export default function PetaRencana({ mulai, tempat, garis }: Props) {
  const wadah = useRef<HTMLDivElement>(null)
  const peta = useRef<L.Map>(null)
  const grup = useRef<L.LayerGroup>(null)

  useEffect(() => {
    const p = buatPeta(wadah.current!, () => {}, { dragging: !L.Browser.mobile })
    grup.current = L.layerGroup().addTo(p)
    peta.current = p
    // Peta baru bisa digeser atau diperbesar setelah ditekan, supaya tidak menahan gulir halaman.
    const kunci = (buka: boolean) => {
      p.scrollWheelZoom[buka ? 'enable' : 'disable']()
      if (L.Browser.mobile) p.dragging[buka ? 'enable' : 'disable']()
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
    const g = grup.current!.clearLayers()
    const di = (t: Titik): L.LatLngTuple => [t.lat, t.lon]
    L.polyline(garis.map((g) => g.map(di)), { className: 'stroke-aksen', weight: 4, opacity: 0.8, interactive: false }).addTo(g)
    if (mulai)
      L.marker(di(mulai), {
        icon: ikon('<span class="block size-full rounded-full border-3 border-white bg-tinta"></span>', 20),
        interactive: false,
        keyboard: false,
      })
        .bindTooltip('Titik berangkat', { permanent: true, direction: 'top', offset: [0, -8], className: 'font-sans font-bold' })
        .addTo(g)
    tempat.forEach((d, i) =>
      L.marker(di(d), {
        icon: ikon(
          `<span class="grid size-full place-items-center rounded-full border-2 border-white bg-aksen font-sans text-base font-bold text-white">${i + 1}</span>`,
          32,
        ),
        keyboard: false,
      })
        .bindTooltip(d.pendek, { direction: 'top', offset: [0, -14], className: 'font-sans font-bold' })
        .addTo(g),
    )
    p.fitBounds(L.latLngBounds([...(mulai ? [mulai] : []), ...tempat].map(di)), { padding: [36, 44], maxZoom: 15, animate: false })
  }, [mulai, tempat, garis])

  return <div ref={wadah} role="region" aria-label={`Peta rencana, ${tempat.length} tempat`} className="isolate h-80 w-full rounded-3xl lg:h-112" />
}
