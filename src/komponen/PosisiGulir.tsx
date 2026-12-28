import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const posisi = new Map<string, number>()

/**
 * Halaman baru mulai dari atas. Tombol kembali memulihkan posisi gulir sebelumnya, begitu juga tautan
 * dengan `state: { pulihkan: true }`.
 */
export default function PosisiGulir() {
  const { pathname, key, state } = useLocation()
  const jenis = useNavigationType()
  const kunci = useRef({ key, pathname })
  const awal = useRef(true)

  useLayoutEffect(() => {
    // Saringan mengganti `key` tanpa menggulir, jadi posisinya disalin ke `key` yang baru.
    if (kunci.current.pathname === pathname) posisi.set(key, window.scrollY)
    kunci.current = { key, pathname }
  }, [key, pathname])

  useLayoutEffect(() => {
    const y = jenis === 'POP' ? posisi.get(key) : state?.pulihkan ? posisi.get(pathname) : 0
    window.scrollTo(0, y ?? 0)
    // Fokus ikut pindah ke isi halaman baru, supaya pengguna keyboard tidak mulai lagi dari menu.
    if (!awal.current) document.getElementById('isi')?.focus({ preventScroll: true })
    awal.current = false
    // Hanya saat halaman berganti, bukan saat saringan mengubah URL.
  }, [pathname])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const simpan = () => {
      posisi.set(kunci.current.key, window.scrollY)
      posisi.set(kunci.current.pathname, window.scrollY)
    }
    window.addEventListener('scroll', simpan, { passive: true })
    return () => window.removeEventListener('scroll', simpan)
  }, [])

  return null
}
