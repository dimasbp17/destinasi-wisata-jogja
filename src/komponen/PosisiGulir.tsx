import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const posisi = new Map<string, number>()

/** Halaman baru mulai dari atas; tombol kembali memulihkan posisi gulir sebelumnya. */
export default function PosisiGulir() {
  const { pathname, key } = useLocation()
  const jenis = useNavigationType()
  const kunci = useRef(key)

  useLayoutEffect(() => {
    kunci.current = key
  }, [key])

  useLayoutEffect(() => {
    window.scrollTo(0, jenis === 'POP' ? (posisi.get(key) ?? 0) : 0)
    // Hanya saat halaman berganti, bukan saat saringan mengubah URL.
  }, [pathname])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const simpan = () => {
      posisi.set(kunci.current, window.scrollY)
    }
    window.addEventListener('scroll', simpan, { passive: true })
    return () => window.removeEventListener('scroll', simpan)
  }, [])

  return null
}
