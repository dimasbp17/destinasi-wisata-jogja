import { useEffect, useRef, useState, type ReactNode } from 'react'
import Ikon from './Ikon'

type Props = { label: string; kepala: ReactNode; className?: string; children: ReactNode }

/** Deretan kartu yang bisa digeser, dengan tombol panah di kanan atas. Isinya berupa <li>. */
export default function Deret({ label, kepala, className = 'gap-5', children }: Props) {
  const daftar = useRef<HTMLUListElement>(null)
  const [ujung, setUjung] = useState({ awal: true, akhir: false })

  const periksa = () => {
    // Pengamat ukuran masih bisa terpanggil sesaat setelah halaman ditinggalkan.
    const d = daftar.current
    if (!d) return
    setUjung({ awal: d.scrollLeft < 8, akhir: d.scrollLeft + d.clientWidth > d.scrollWidth - 8 })
  }

  useEffect(() => {
    const amati = new ResizeObserver(periksa)
    amati.observe(daftar.current!)
    return () => amati.disconnect()
  }, [])

  const geser = (arah: 1 | -1) => {
    const d = daftar.current!
    const kartu = d.children[0] as HTMLElement | undefined
    const halus = !matchMedia('(prefers-reduced-motion: reduce)').matches
    d.scrollBy({ left: arah * Math.max(kartu?.offsetWidth ?? 0, d.clientWidth * 0.6), behavior: halus ? 'smooth' : 'auto' })
  }

  return (
    <>
      <div className="wadah flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">{kepala}</div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className="tombol-bulat" aria-label={`Geser ${label} ke kiri`} disabled={ujung.awal} onClick={() => geser(-1)}>
            <Ikon nama="kiri" />
          </button>
          <button type="button" className="tombol-bulat" aria-label={`Geser ${label} ke kanan`} disabled={ujung.akhir} onClick={() => geser(1)}>
            <Ikon nama="kanan" />
          </button>
        </div>
      </div>
      <ul ref={daftar} aria-label={label} onScroll={periksa} className={`deret mt-8 pb-2 ${className}`}>
        {children}
      </ul>
    </>
  )
}
