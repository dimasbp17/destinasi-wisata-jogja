import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useBerangkat } from './Berangkat'
import Ikon from './Ikon'
import { bukaTitikBerangkat } from './TitikBerangkat'

const menu: { ke: string; label: string; lanjutan?: string }[] = [
  { ke: '/jelajah', label: 'Semua' },
  { ke: '/pantai', label: 'Pantai' },
  { ke: '/candi', label: 'Candi' },
  { ke: '/alam', label: 'Alam' },
  { ke: '/museum', label: 'Museum' },
  { ke: '/kota', label: 'Kota' },
  { ke: '/panduan', label: 'Tips', lanjutan: ' pantai' },
]

type Posisi = 'atas' | 'sembunyi' | 'menempel'

/** Menu bersembunyi saat halaman digulir turun dan muncul lagi saat digulir naik. */
function usePosisi() {
  const [posisi, setPosisi] = useState<Posisi>('atas')
  useEffect(() => {
    let lama = window.scrollY
    const periksa = () => {
      const y = window.scrollY
      if (y < 16) setPosisi('atas')
      else if (Math.abs(y - lama) < 8) return
      else setPosisi(y < lama ? 'menempel' : 'sembunyi')
      lama = y
    }
    window.addEventListener('scroll', periksa, { passive: true })
    return () => window.removeEventListener('scroll', periksa)
  }, [])
  return posisi
}

// Di HP, yang menempel hanya baris menunya supaya tidak memakan layar.
const geser: Record<Posisi, string> = {
  atas: '',
  sembunyi: '-translate-y-full focus-within:translate-y-0',
  menempel: '-translate-y-14 shadow-[0_8px_24px_-16px_rgb(22_26_43/0.4)] focus-within:translate-y-0 lg:translate-y-0',
}

/** Menu atas. `diFoto` untuk halaman yang dibuka dengan foto selebar layar. */
export default function Kepala({ diFoto }: { diFoto: boolean }) {
  const { titik } = useBerangkat()
  const { pathname } = useLocation()
  const posisi = usePosisi()
  const bening = diFoto && posisi === 'atas'
  return (
    <header
      className={`sticky top-0 z-30 h-(--tinggi-kepala) transition-transform duration-200 motion-reduce:transition-none ${geser[posisi]} ${
        diFoto ? '-mb-(--tinggi-kepala)' : ''
      } ${bening ? 'text-white' : 'border-b border-garis bg-white'}`}
    >
      <div className="wadah flex flex-wrap items-center justify-between gap-x-6 lg:h-full lg:flex-nowrap">
        <Link to="/" className="flex h-14 items-center font-judul text-xl leading-none font-extrabold tracking-tight whitespace-nowrap">
          Wisata Jogja
        </Link>
        <nav
          aria-label="Menu utama"
          className="order-last -mx-2 flex w-[calc(100%+1rem)] justify-between text-sm min-[390px]:text-[0.95rem] sm:justify-start sm:text-base lg:order-none lg:mx-0 lg:w-auto lg:gap-2"
        >
          {menu.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              onClick={() => m.ke === pathname && window.scrollTo(0, 0)}
              className={({ isActive }) =>
                `flex h-12 items-center border-b-2 px-1 font-medium whitespace-nowrap sm:px-3 ${
                  isActive ? (bening ? 'border-white font-bold' : 'border-aksen font-bold text-aksen') : 'border-transparent hover:border-current'
                }`
              }
            >
              {m.label}
              {/* Di HP tidak muat, jadi hanya dibaca pembaca layar. */}
              {m.lanjutan && <span className="whitespace-pre max-sm:sr-only">{m.lanjutan}</span>}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={bukaTitikBerangkat}
          className={`inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-base font-semibold whitespace-nowrap ${
            bening ? 'border-white/80 hover:bg-white hover:text-tinta' : 'border-garis hover:border-aksen hover:text-aksen-tua'
          }`}
        >
          <Ikon nama="pin" />
          <span className="sr-only">Ganti titik berangkat: </span>
          {titik ? 'Titik pilihanmu' : 'Rewulu Kulon'}
        </button>
      </div>
    </header>
  )
}
