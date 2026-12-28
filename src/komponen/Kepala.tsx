import { Link, NavLink } from 'react-router-dom'
import { useBerangkat } from './Berangkat'
import Ikon from './Ikon'
import { bukaTitikBerangkat } from './TitikBerangkat'

const menu = [
  { ke: '/pantai', label: 'Pantai' },
  { ke: '/candi', label: 'Candi' },
  { ke: '/alam', label: 'Alam' },
  { ke: '/museum', label: 'Museum' },
  { ke: '/keluarga', label: 'Keluarga' },
  { ke: '/panduan', label: 'Panduan' },
]

/** Menu atas. `diFoto` untuk halaman yang dibuka dengan foto selebar layar. */
export default function Kepala({ diFoto }: { diFoto: boolean }) {
  const { titik } = useBerangkat()
  return (
    <header className={diFoto ? 'absolute inset-x-0 top-0 z-20 text-white' : 'border-b border-garis bg-white'}>
      <div className="wadah flex flex-wrap items-center justify-between gap-x-6 pt-3 lg:flex-nowrap lg:py-4">
        <Link to="/" className="py-2 font-judul text-xl leading-none font-extrabold tracking-tight whitespace-nowrap">
          Wisata Jogja
        </Link>
        <nav
          aria-label="Menu utama"
          className="order-last -mx-2 flex w-[calc(100%+1rem)] justify-between text-[0.95rem] sm:w-auto sm:justify-start sm:text-base lg:order-none lg:mx-0 lg:gap-2"
        >
          {menu.map((m) => (
            <NavLink
              key={m.ke}
              to={m.ke}
              className={({ isActive }) =>
                `border-b-2 px-1.5 py-2.5 font-medium whitespace-nowrap sm:px-3 ${
                  isActive ? (diFoto ? 'border-white font-bold' : 'border-aksen font-bold text-aksen') : 'border-transparent hover:border-current'
                }`
              }
            >
              {m.label}
            </NavLink>
          ))}
        </nav>
        <button
          type="button"
          onClick={bukaTitikBerangkat}
          className={`inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-base font-semibold whitespace-nowrap ${
            diFoto ? 'border-white/80 hover:bg-white hover:text-tinta' : 'border-garis hover:border-aksen hover:text-aksen-tua'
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
