import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useBerangkat } from './Berangkat'
import Ikon, { type NamaIkon } from './Ikon'
import { bukaTitikBerangkat } from './TitikBerangkat'

const menu: { ke: string; label: string; ikon: NamaIkon }[] = [
  { ke: '/jelajah', label: 'Semua', ikon: 'semua' },
  { ke: '/pantai', label: 'Pantai', ikon: 'pantai' },
  { ke: '/candi', label: 'Candi', ikon: 'candi' },
  { ke: '/alam', label: 'Alam', ikon: 'alam' },
  { ke: '/museum', label: 'Museum', ikon: 'museum' },
  { ke: '/kota', label: 'Kota', ikon: 'kota' },
  { ke: '/rekreasi', label: 'Rekreasi', ikon: 'rekreasi' },
  { ke: '/panduan', label: 'Tips pantai', ikon: 'kabar' },
]

/** Jumlah menu yang berjajar di desktop. Kalau lebih, sisanya masuk dropdown "Lainnya". */
const maksBerjajar = 8
const berjajar = menu.length > maksBerjajar ? menu.slice(0, maksBerjajar - 1) : menu
const lainnya = menu.slice(berjajar.length)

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

const geser: Record<Posisi, string> = {
  atas: '',
  sembunyi: '-translate-y-full has-focus-visible:translate-y-0',
  menempel: 'shadow-[0_8px_24px_-16px_rgb(22_26_43/0.4)]',
}

/** Buka-tutup menu. Menutup sendiri saat pindah halaman, menekan Escape, atau menekan di luarnya. */
function useBukaMenu() {
  const [buka, setBuka] = useState(false)
  const wadah = useRef<HTMLDivElement>(null)
  const tombol = useRef<HTMLButtonElement>(null)
  const { key } = useLocation()
  useEffect(() => setBuka(false), [key])
  useEffect(() => {
    if (!buka) return
    const diLuar = (e: Event) => !wadah.current?.contains(e.target as Node) && setBuka(false)
    const saatTombol = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setBuka(false)
      tombol.current?.focus()
    }
    document.addEventListener('pointerdown', diLuar)
    document.addEventListener('focusin', diLuar)
    document.addEventListener('keydown', saatTombol)
    return () => {
      document.removeEventListener('pointerdown', diLuar)
      document.removeEventListener('focusin', diLuar)
      document.removeEventListener('keydown', saatTombol)
    }
  }, [buka])
  return { buka, wadah, tombol, ganti: () => setBuka(!buka), tutup: () => setBuka(false) }
}

/** Daftar tautan berikon, untuk menu HP dan dropdown "Lainnya". */
function DaftarMenu({ isi, onPilih }: { isi: typeof menu; onPilih: () => void }) {
  const { pathname } = useLocation()
  return (
    <ul>
      {isi.map((m) => (
        <li key={m.ke}>
          <NavLink
            to={m.ke}
            onClick={() => {
              onPilih()
              if (m.ke === pathname) window.scrollTo(0, 0)
            }}
            className={({ isActive }) =>
              `flex min-h-12 items-center gap-3 rounded-xl px-3 text-base whitespace-nowrap hover:bg-kabut ${
                isActive ? 'font-bold text-aksen' : 'font-medium text-tinta'
              }`
            }
          >
            <Ikon nama={m.ikon} />
            {m.label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

/** Menu atas. `diFoto` untuk halaman yang dibuka dengan foto selebar layar. */
export default function Kepala({ diFoto }: { diFoto: boolean }) {
  const { titik } = useBerangkat()
  const { pathname } = useLocation()
  const posisi = usePosisi()
  const hp = useBukaMenu()
  const sisa = useBukaMenu()
  const bening = diFoto && posisi === 'atas' && !hp.buka
  const garis = (aktif: boolean) =>
    aktif ? (bening ? 'border-white font-bold' : 'border-aksen font-bold text-aksen') : 'border-transparent hover:border-current'
  return (
    <header
      className={`sticky top-0 z-30 h-(--tinggi-kepala) transition-transform duration-200 motion-reduce:transition-none ${
        hp.buka || sisa.buka ? '' : geser[posisi]
      } ${diFoto ? '-mb-(--tinggi-kepala)' : ''} ${bening ? 'text-white' : 'border-b border-garis bg-white'}`}
    >
      <div className="wadah flex h-full items-center gap-2 lg:justify-between lg:gap-6">
        <Link to="/" className="mr-auto flex h-14 items-center font-judul text-xl leading-none font-extrabold tracking-tight whitespace-nowrap lg:mr-0">
          Wisata Jogja
        </Link>
        <nav aria-label="Menu utama" className="hidden text-base lg:flex lg:gap-2">
          {berjajar.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              onClick={() => m.ke === pathname && window.scrollTo(0, 0)}
              className={({ isActive }) => `flex h-12 items-center border-b-2 px-3 font-medium whitespace-nowrap ${garis(isActive)}`}
            >
              {m.label}
            </NavLink>
          ))}
          {lainnya.length > 0 && (
            <div ref={sisa.wadah} className="relative">
              <button
                ref={sisa.tombol}
                type="button"
                aria-expanded={sisa.buka}
                onClick={sisa.ganti}
                className={`flex h-12 cursor-pointer items-center gap-1 border-b-2 px-3 font-medium ${garis(lainnya.some((m) => pathname.startsWith(m.ke)))}`}
              >
                Lainnya
                <Ikon nama="kanan" className={`size-4 ${sisa.buka ? '-rotate-90' : 'rotate-90'}`} />
              </button>
              {sisa.buka && (
                <div className="absolute top-full right-0 mt-2 min-w-52 rounded-2xl border border-garis bg-white p-2 shadow-lg">
                  <DaftarMenu isi={lainnya} onPilih={sisa.tutup} />
                </div>
              )}
            </div>
          )}
        </nav>
        <button
          type="button"
          onClick={bukaTitikBerangkat}
          className={`inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-base font-semibold whitespace-nowrap sm:px-4 ${
            bening ? 'border-white/80 hover:bg-white hover:text-tinta' : 'border-garis hover:border-aksen hover:text-aksen-tua'
          }`}
        >
          <Ikon nama="pin" />
          <span className="sr-only">Ganti titik berangkat: </span>
          <span className="truncate">{titik ? 'Titik pilihanmu' : 'Rewulu Kulon'}</span>
        </button>
        <div ref={hp.wadah} className="lg:hidden">
          <button
            ref={hp.tombol}
            type="button"
            aria-label={hp.buka ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={hp.buka}
            onClick={hp.ganti}
            className="-mr-2.5 grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <Ikon nama={hp.buka ? 'tutup' : 'menu'} className="size-6" />
          </button>
          {hp.buka && (
            <nav
              aria-label="Menu utama"
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--tinggi-kepala))] overflow-y-auto border-b border-garis bg-white px-1 py-2 shadow-[0_24px_40px_-24px_rgb(22_26_43/0.4)] sm:px-3"
            >
              <DaftarMenu isi={menu} onPilih={hp.tutup} />
            </nav>
          )}
        </div>
      </div>
    </header>
  )
}
