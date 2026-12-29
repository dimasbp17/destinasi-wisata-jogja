import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBerangkat } from '../komponen/Berangkat'
import Deret from '../komponen/Deret'
import Ikon from '../komponen/Ikon'
import IndeksKategori from '../komponen/IndeksKategori'
import Kartu from '../komponen/Kartu'
import Pilihan from '../komponen/Pilihan'
import Sampul from '../komponen/Sampul'
import TabKategori from '../komponen/TabKategori'
import SorotanRencana from '../komponen/SorotanRencana'
import TanpaFoto from '../komponen/TanpaFoto'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'
import { usePilihAcak } from '../komponen/usePilihAcak'
import { namaKategori, sebutan, tautan, urlFoto, urlLisensi, type Kategori } from '../data'
import { teksDicek } from '../data/musiman'
import { opsiAkses } from '../data/akses'
import { kunci } from '../data/osrm'

const kategori: Kategori[] = ['pantai', 'candi', 'alam', 'museum', 'kota', 'rekreasi', 'kuliner', 'oleh-oleh']

// Dipilih karena terkenal, jalannya mudah, dan datanya lengkap.
const pilihan: Record<Kategori, string[]> = {
  pantai: ['drini', 'depok', 'glagah', 'indrayanti'],
  candi: ['ratu-boko', 'prambanan', 'sambisari', 'kimpulan'],
  alam: ['tebing-breksi', 'kaliurang', 'pinus-pengger', 'nglanggeran'],
  museum: ['sonobudoyo', 'vredeburg', 'dirgantara', 'ullen-sentalu'],
  kota: ['tamansari', 'malioboro', 'kotagede', 'tugu-jogja'],
  rekreasi: ['gembira-loka', 'heha-sky-view', 'taman-pintar', 'obelix-hills'],
  kuliner: ['sate-klathak-pak-pong', 'gudeg-yu-djum-wijilan', 'kopi-joss-lik-man', 'mangut-lele-mbah-marto'],
  'oleh-oleh': ['geplak-mbok-tumpuk', 'cokelat-monggo', 'teras-malioboro', 'bakpia-pathok-25'],
}

const isiHalaman: [judul: string, ket: string][] = [
  ['Jarak dari tempatmu', 'Isi titik berangkat untuk melihat jarak, waktu tanpa macet, dan jalurnya di peta.'],
  ['Cara ke sana', 'Naik mobil, motor, atau angkutan umum, dengan kondisi jalan dan parkirannya.'],
  ['Biaya dan kabar', 'Tiket, parkir, jam buka, dan penutupan. Sumber dan tahunnya ikut ditulis.'],
]

export default function Beranda() {
  const navigate = useNavigate()
  const pilihAcak = usePilihAcak()
  const { titik, semua, perKategori, cari: cariTempat } = useBerangkat()
  const [cari, setCari] = useState('')
  const [akses, setAkses] = useState('')
  const [tab, setTab] = useState<Kategori>()
  const [saring, setSaring] = useState<Kategori>()

  const terpilih = saring
    ? pilihan[saring].map((s) => cariTempat(saring, s)!)
    : [0, 1].flatMap((i) => kategori.map((k) => cariTempat(k, pilihan[k][i])!))
  const peta = new Map(semua.map((d) => [kunci(d), d]))
  const parangtritis = cariTempat('pantai', 'parangtritis')!
  const penutup = parangtritis.foto[1]
  const perluCek = semua.filter((d) => d.tutup || d.peringatan)

  return (
    <>
      <title>Wisata Jogja</title>
      <Sampul
        foto="sampul-candi"
        posisi="object-top"
        bawah
        className="min-h-176 lg:min-h-[min(100svh,64rem)]"
        tindih="h-40 lg:h-28"
        kredit={
          <>
            Foto:{' '}
            <a
              className="underline underline-offset-3"
              href="https://commons.wikimedia.org/wiki/File:A_Good_Morning_in_Prambanan_Temple.jpg"
              target="_blank"
              rel="noreferrer"
            >
              Candi Prambanan
            </a>
            , Aditya Prabaswara,{' '}
            <a className="underline underline-offset-3" href={urlLisensi('CC BY 2.0')} target="_blank" rel="license noreferrer">
              CC BY 2.0
            </a>
            , dipotong
          </>
        }
      >
        <h1 className="mt-48 max-w-5xl text-[clamp(2.3rem,11.2vw,2.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-white sm:text-7xl lg:text-[6.5rem]">
          Mau jalan-jalan <span className="whitespace-nowrap">ke mana</span> di Jogja?
        </h1>
        <p className="mt-5 max-w-xl text-lg">
          {semua.length} pantai, candi, wisata alam, museum, wisata kota, tempat rekreasi, tempat makan, dan tempat oleh-oleh di Daerah Istimewa Yogyakarta.
        </p>
      </Sampul>

      <div className="wadah">
        <form
          role="search"
          className="kartu-cari -mt-40 lg:-mt-28"
          onSubmit={(e) => {
            e.preventDefault()
            const param = new URLSearchParams(Object.entries({ cari: cari.trim(), akses }).filter(([, n]) => n))
            navigate(`/${tab ?? 'jelajah'}${param.size ? `?${param}` : ''}`)
          }}
        >
          <TabKategori aktif={tab} onPilih={setTab} />
          <div className="mt-5 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.5fr_1.2fr_auto]">
            <div>
              <span className="label">Berangkat dari</span>
              <button type="button" onClick={bukaTitikBerangkat} className="isian flex cursor-pointer items-center gap-2 text-left">
                <Ikon nama="pin" className="size-5 text-aksen" />
                <span className={`truncate ${titik ? '' : 'text-redup'}`}>{titik ? `${titik.lat}, ${titik.lon}` : 'Isi untuk cek jarak'}</span>
              </button>
            </div>
            <label>
              <span className="label">Nama, kegiatan, atau fasilitas</span>
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Prambanan, snorkeling, senja"
                className="isian"
              />
            </label>
            <Pilihan label="Akses" opsi={opsiAkses} nilai={akses} onGanti={setAkses} />
            <button type="submit" className="tombol w-full lg:w-auto">
              <Ikon nama="cari" />
              Cari
            </button>
          </div>
        </form>
      </div>

      <section className="mt-16 lg:mt-24">
        <IndeksKategori />
      </section>

      <section className="mt-20 overflow-hidden lg:mt-28">
        <Deret
          key={saring ?? 'semua'}
          label="tempat pilihan"
          className="items-start gap-5"
          kepala={
            <>
              <h2 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">Tempat terkenal untuk memulai</h2>
              <div role="group" aria-label="Saring tempat pilihan" className="mt-5 -ml-1 flex flex-wrap">
                {[undefined, ...kategori].map((k) => (
                  <button key={k ?? 'semua'} type="button" aria-pressed={k === saring} onClick={() => setSaring(k)} className="pil">
                    {k ? namaKategori[k] : 'Semua'}
                  </button>
                ))}
              </div>
            </>
          }
        >
          {/* Tinggi fotonya sama, lebarnya mengikuti bentuk foto aslinya. */}
          {terpilih.map((d) => (
            <li
              key={d.kategori + d.slug}
              className={`shrink-0 snap-start ${d.foto[0].tinggi > d.foto[0].lebar ? 'w-60 lg:w-72' : 'w-[84%] sm:w-120 lg:w-140'}`}
            >
              <Kartu data={d} rasio="h-72 lg:h-96" tampilKategori={!saring} />
            </li>
          ))}
        </Deret>
        <div className="wadah mt-8">
          <Link to={saring ? `/${saring}` : '/jelajah'} className="tombol-garis">
            Lihat semua {saring ? `${perKategori[saring].length} ${sebutan[saring]}` : `${semua.length} tempat`}
          </Link>
        </div>
      </section>

      <section className="mt-20 lg:mt-28">
        <SorotanRencana peta={peta} />
      </section>

      <section className="wadah mt-20 grid gap-x-16 gap-y-8 lg:mt-32 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="text-3xl sm:text-4xl">Yang bisa kamu cek di tiap tempat</h2>
        <dl className="divide-y divide-garis border-y border-garis">
          {isiHalaman.map(([judul, ket]) => (
            <div key={judul} className="py-5 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-6">
              <dt className="font-judul text-xl leading-snug font-bold">{judul}</dt>
              <dd className="mt-1 text-redup sm:mt-0">{ket}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 overflow-hidden bg-kabut py-16 lg:mt-28 lg:py-20">
        <Deret
          label="tempat yang perlu dicek"
          kepala={
            <>
              <h2 className="text-3xl sm:text-4xl">Cek dulu sebelum ke sini</h2>
              <p className="mt-2 text-redup">
                {perluCek.length} tempat sedang tutup atau punya peringatan, per {teksDicek}.
              </p>
            </>
          }
        >
          {perluCek.map((d) => (
            <li key={d.kategori + d.slug} className="w-[88%] shrink-0 snap-start sm:w-120">
              <Link to={tautan(d)} className="group grid h-full grid-cols-[2fr_3fr] gap-4 rounded-2xl bg-white p-3 sm:grid-cols-2 sm:gap-6">
                <span className="block min-h-52 overflow-hidden rounded-xl bg-kabut">
                  {d.foto[0] ? (
                    <img src={urlFoto(d.foto[0].file, true)} alt="" loading="lazy" className="size-full object-cover" />
                  ) : (
                    <TanpaFoto data={d} />
                  )}
                </span>
                <span className="flex flex-col justify-between gap-4 py-2 pr-2">
                  <span className="leading-snug font-semibold text-awas">
                    <Ikon nama="awas" className="mb-2 size-6" />
                    {d.tutup ?? d.peringatan}
                  </span>
                  <span>
                    <span className="block font-judul text-lg leading-snug font-bold underline-offset-4 group-hover:underline">{d.nama}</span>
                    <span className="block text-base text-redup">{[d.kapanewon, d.wilayah].filter(Boolean).join(', ')}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </Deret>
      </section>

      {/* Fotonya menerus ke belakang siluet di menu bawah. */}
      <section className="relative isolate -mb-44 flex min-h-160 flex-col bg-tinta pt-24 pb-60 text-white sm:-mb-52 sm:pb-72 lg:-mb-60 lg:min-h-200 lg:pt-36">
        <img
          src={urlFoto(penutup.file)}
          alt=""
          width={penutup.lebar}
          height={penutup.tinggi}
          loading="lazy"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-tinta/70 via-tinta/40 to-transparent" />
        <div className="wadah">
          <h2 className="max-w-3xl text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-7xl">Masih bingung mau ke mana?</h2>
          <p className="mt-5 max-w-lg text-lg">Biar dipilihkan satu tempat yang jalannya mudah dan tidak sedang punya peringatan.</p>
          <button type="button" onClick={() => pilihAcak()} className="tombol mt-7">
            Pilihkan satu tempat
          </button>
          <p className="mt-10 text-sm">
            <Link to={tautan(parangtritis)} className="underline underline-offset-3">
              Foto: {parangtritis.nama}
            </Link>
          </p>
        </div>
      </section>
    </>
  )
}
