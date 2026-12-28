import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Kategori } from '../data'
import Ikon from './Ikon'

const tab: { id?: Kategori; label: string }[] = [
  { label: 'Semua' },
  { id: 'pantai', label: 'Pantai' },
  { id: 'candi', label: 'Candi' },
  { id: 'alam', label: 'Alam' },
  { id: 'museum', label: 'Museum' },
  { id: 'kota', label: 'Kota' },
  { id: 'rekreasi', label: 'Rekreasi' },
  { id: 'kuliner', label: 'Kuliner' },
  { id: 'oleh-oleh', label: 'Oleh-oleh' },
]

type Props = {
  aktif?: Kategori
  /** Diisi kalau tab berupa tautan ke halaman daftar. */
  alamat?: (id?: Kategori) => string
  /** Diisi kalau tab hanya memilih, tanpa pindah halaman. */
  onPilih?: (id?: Kategori) => void
}

/** Tab kategori di bagian atas kartu pencarian. */
export default function TabKategori({ aktif, alamat, onPilih }: Props) {
  const gaya = (id?: Kategori) =>
    `flex min-h-12 shrink-0 cursor-pointer flex-col items-center gap-1 border-b-2 px-0.5 pb-2.5 text-xs font-semibold min-[390px]:text-[0.8rem] md:flex-row md:gap-2 md:px-0 md:text-base ${
      id === aktif ? 'border-aksen text-aksen' : 'border-transparent text-redup hover:text-tinta'
    }`
  const isi = (id: Kategori | undefined, label: string): ReactNode => (
    <>
      <Ikon nama={id ?? 'semua'} />
      {label}
    </>
  )
  // Di layar kecil tabnya digeser, jadi yang aktif dibawa ke tengah.
  const wadah = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const geser = () => {
      const w = wadah.current
      const t = w?.querySelector<HTMLElement>('[aria-current=page], [aria-pressed=true]')
      if (w && t) w.scrollLeft += t.getBoundingClientRect().left - w.getBoundingClientRect().left - (w.clientWidth - t.clientWidth) / 2
    }
    geser()
    // Lebar tab berubah setelah hurufnya termuat.
    document.fonts.ready.then(geser)
  }, [aktif])

  return (
    <div
      ref={wadah}
      role={alamat ? 'navigation' : 'group'}
      aria-label="Kategori"
      className="flex justify-between gap-1.5 overflow-x-auto overflow-y-hidden border-b border-garis [scrollbar-width:none] md:justify-start md:gap-4 lg:gap-8"
    >
      {tab.map(({ id, label }) =>
        alamat ? (
          <Link key={label} to={alamat(id)} aria-current={id === aktif ? 'page' : undefined} className={gaya(id)}>
            {isi(id, label)}
          </Link>
        ) : (
          <button key={label} type="button" aria-pressed={id === aktif} onClick={() => onPilih?.(id)} className={gaya(id)}>
            {isi(id, label)}
          </button>
        ),
      )}
    </div>
  )
}
