import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/** Peta Leaflet dengan petak OpenStreetMap. `onGagal` dipanggil kalau petaknya tidak bisa dimuat. */
export function buatPeta(wadah: HTMLElement, onGagal: () => void, opsi?: L.MapOptions) {
  const p = L.map(wadah, { zoomControl: false, scrollWheelZoom: false, ...opsi })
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
  return p
}
