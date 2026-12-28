import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Kartu from '../komponen/Kartu'
import { useBerangkat } from '../komponen/Berangkat'
import { sebutan, urlFoto, type Kategori } from '../data'

const kategori: { id: Kategori; judul: string; ket: string }[] = [
  { id: 'pantai', judul: 'Pantai', ket: 'Sepanjang pesisir Gunungkidul, dari Gesing sampai Sadeng' },
  { id: 'candi', judul: 'Candi', ket: 'Sleman, Klaten, dan Magelang, termasuk Borobudur' },
  { id: 'alam', judul: 'Wisata alam', ket: 'Gunung, gua, air terjun, dan hutan, dari Merapi sampai Gunungkidul' },
  { id: 'museum', judul: 'Museum', ket: 'Sejarah, budaya, seni, dan ilmu, dari pusat kota sampai lereng Merapi' },
]

// Dipilih karena terkenal, bisa dicapai mobil, dan datanya lengkap.
const pilihan: Record<Kategori, string[]> = {
  candi: ['prambanan', 'plaosan', 'sambisari', 'borobudur'],
  alam: ['tebing-breksi', 'kaliurang', 'pinus-pengger', 'nglanggeran'],
  museum: ['sonobudoyo', 'vredeburg', 'dirgantara', 'ullen-sentalu'],
  pantai: ['drini', 'kukup', 'krakal', 'indrayanti'],
}

const judulPilihan: Record<Kategori, string> = {
  candi: 'Mulai dari candi ini',
  alam: 'Mulai dari wisata alam ini',
  museum: 'Mulai dari museum ini',
  pantai: 'Mulai dari pantai ini',
}

const sampul: Record<Kategori, string> = {
  pantai: 'sampul-pantai',
  candi: 'candi-prambanan-1',
  alam: 'sampul-alam',
  museum: 'museum-sonobudoyo-1',
}

export default function Beranda() {
  const navigate = useNavigate()
  const { asal, semua, perKategori, cari: cariTempat } = useBerangkat()
  const [cari, setCari] = useState('')

  return (
    <>
      <title>Destinasi Wisata Jogja</title>
      <section className="relative isolate overflow-hidden bg-tinta">
        <img
          src={urlFoto('sampul-candi')}
          alt="Candi Plaosan di bawah langit biru"
          width={1920}
          height={1280}
          fetchPriority="high"
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-tinta/90 via-tinta/45 to-tinta/10" />
        <div className="wadah flex min-h-128 flex-col justify-end py-10 sm:min-h-144 sm:py-14">
          <h1 className="max-w-3xl text-4xl text-white sm:text-6xl">Mau jalan-jalan ke mana di Jogja?</h1>
          <p className="mt-4 max-w-xl text-lg text-white">
            {semua.length} pantai, candi, wisata alam, dan museum, lengkap dengan jarak dari {asal}, akses mobil, biaya, dan
            kondisi terbarunya.
          </p>
          <form
            role="search"
            className="mt-6 flex max-w-xl gap-2 rounded-2xl bg-white p-2"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(cari.trim() ? `/jelajah?cari=${encodeURIComponent(cari.trim())}` : '/jelajah')
            }}
          >
            <input
              type="search"
              aria-label="Cari destinasi"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Prambanan, snorkeling, senja"
              className="h-12 min-w-0 flex-1 rounded-xl px-3 placeholder:text-redup"
            />
            <button type="submit" className="tombol cursor-pointer">
              Cari
            </button>
          </form>
          <p className="mt-4 text-sm text-white/80">
            Foto:{' '}
            <a
              className="underline underline-offset-3"
              href="https://commons.wikimedia.org/wiki/File:Kemegahan_Candi_Plaosan.jpg"
              target="_blank"
              rel="noreferrer"
            >
              Kemegahan Candi Plaosan
            </a>
            , Yasuspade, CC BY-SA 4.0
          </p>
        </div>
      </section>

      <div className="wadah">
        <section className="mt-12 grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {kategori.map((k) => (
            <Link
              key={k.id}
              to={`/${k.id}`}
              className="group relative isolate flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl p-6 lg:min-h-96"
            >
              <img
                src={urlFoto(sampul[k.id])}
                alt=""
                loading="lazy"
                className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-tinta/85 via-tinta/20 to-transparent" />
              <h2 className="text-3xl text-white xl:text-4xl">
                {perKategori[k.id].length} {k.judul}
              </h2>
              <p className="mt-1 text-white">{k.ket}</p>
            </Link>
          ))}
        </section>

        {(['candi', 'alam', 'museum', 'pantai'] as const).map((k) => (
          <section key={k} className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl">{judulPilihan[k]}</h2>
                <p className="mt-1 text-redup">Terkenal dan bisa dicapai dengan mobil.</p>
              </div>
              <Link to={`/${k}`} className="tombol-garis">
                Lihat semua {sebutan[k]}
              </Link>
            </div>
            <ul className="mt-6 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {pilihan[k].map((s) => (
                <li key={s}>
                  <Kartu data={cariTempat(k, s)!} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-16 grid overflow-hidden rounded-3xl bg-laut-muda md:grid-cols-2">
          <img
            src={urlFoto('indrayanti-2')}
            alt="Pantai Indrayanti"
            loading="lazy"
            className="h-60 w-full object-cover md:h-full md:max-h-96"
          />
          <div className="flex flex-col items-start justify-center p-6 sm:p-10">
            <h2 className="text-3xl">Bawa bayi, atau ada yang susah jalan jauh?</h2>
            <p className="mt-3 max-w-prose">
              Ada lima pantai yang paling cocok, dengan contoh rencana setengah hari dan perkiraan biayanya.
            </p>
            <Link to="/keluarga" className="tombol mt-5">
              Lihat pantai untuk keluarga
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
