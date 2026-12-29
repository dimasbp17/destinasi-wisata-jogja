import { akar } from '../data/akar'

/** Dipanggil dengan fungsi untuk memakai versi baru, setiap kali ada versi yang siap. */
let saatBaru: ((pakai: () => void) => void) | undefined
let pakai: (() => void) | undefined

const kabari = (f: () => void) => {
  pakai = f
  saatBaru?.(f)
}

export function pantauVersi(f: (pakai: () => void) => void) {
  saatBaru = f
  if (pakai) f(pakai)
  return () => {
    saatBaru = undefined
  }
}

/** Memasang service worker, supaya web bisa dibuka tanpa sinyal. Tidak berlaku di server pengembangan. */
export async function daftarkanPekerja() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  let diminta = false
  let dikendalikan = !!sw.controller
  sw.addEventListener('controllerchange', () => {
    if (diminta) return location.reload()
    // Versi barunya dipakai dari tab lain. Halaman ini tidak dimuat ulang sendiri, supaya yang sedang diketik tidak hilang.
    if (dikendalikan) kabari(() => location.reload())
    dikendalikan = true
  })
  try {
    const r = await sw.register(`${akar}sw.js`, { updateViaCache: 'none' })
    const tawarkan = () => {
      const menunggu = r.waiting
      if (!menunggu || !sw.controller) return
      kabari(() => {
        diminta = true
        menunggu.postMessage('pakai-versi-baru')
      })
    }
    tawarkan()
    r.addEventListener('updatefound', () => {
      r.installing?.addEventListener('statechange', tawarkan)
    })
    // Web yang dipasang di HP bisa terbuka berhari-hari, jadi dicek lagi tiap kali dilihat.
    const cek = () => document.visibilityState === 'visible' && navigator.onLine && r.update().catch(() => {})
    document.addEventListener('visibilitychange', cek)
    window.addEventListener('online', cek)
  } catch {}
}
