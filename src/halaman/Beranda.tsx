import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBerangkat } from '../komponen/Berangkat'
import Deret from '../komponen/Deret'
import Ikon, { type NamaIkon } from '../komponen/Ikon'
import Kartu from '../komponen/Kartu'
import Pilihan from '../komponen/Pilihan'
import Sampul from '../komponen/Sampul'
import TabKategori from '../komponen/TabKategori'
import KartuContoh from '../komponen/KartuContoh'
import TanpaFoto from '../komponen/TanpaFoto'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'
import { usePilihAcak } from '../komponen/usePilihAcak'
import { namaKategori, sebutan, tautan, urlFoto, urlLisensi, type Kategori } from '../data'
import { teksDicek } from '../data/musiman'
import { opsiAkses } from '../data/akses'
import { contohRencana } from '../data/contohRencana'
import { kunci } from '../data/osrm'

const kategori: Kategori[] = ['pantai', 'candi', 'alam', 'museum', 'kota', 'rekreasi', 'kuliner', 'oleh-oleh']

// Dipilih karena terkenal, jalannya mudah, dan datanya lengkap.
const pilihan: Record<Kategori, string[]> = {
  pantai: ['drini', 'depok', 'glagah', 'indrayanti'],
  candi: ['prambanan', 'plaosan', 'sambisari', 'borobudur'],
  alam: ['tebing-breksi', 'kaliurang', 'pinus-pengger', 'nglanggeran'],
  museum: ['sonobudoyo', 'vredeburg', 'dirgantara', 'ullen-sentalu'],
  kota: ['tamansari', 'malioboro', 'kotagede', 'tugu-jogja'],
  rekreasi: ['gembira-loka', 'heha-sky-view', 'taman-pintar', 'obelix-hills'],
  kuliner: ['sate-klathak-pak-pong', 'gudeg-yu-djum-wijilan', 'kopi-joss-lik-man', 'mangut-lele-mbah-marto'],
  'oleh-oleh': ['geplak-mbok-tumpuk', 'cokelat-monggo', 'teras-malioboro', 'bakpia-pathok-25'],
}

const isiHalaman: { ikon: NamaIkon; judul: string; ket: string }[] = [
  { ikon: 'pin', judul: 'Jarak dari tempatmu', ket: 'Isi titik berangkat untuk melihat jarak, waktu tanpa macet, dan jalurnya di peta.' },
  { ikon: 'mobil', judul: 'Cara ke sana', ket: 'Naik mobil, motor, atau angkutan umum, dengan kondisi jalan dan parkirannya.' },
  { ikon: 'kabar', judul: 'Biaya dan kabar', ket: 'Tiket, parkir, jam buka, dan penutupan. Sumber dan tahunnya ikut ditulis.' },
]

const ajakan: [Kategori, string, string][] = [
  ['pantai', 'ngrenehan', 'h-40 lg:h-52'],
  ['candi', 'sewu', 'h-40 lg:h-60 lg:-translate-y-10'],
  ['alam', 'kaliadem', 'h-40 lg:h-60'],
  ['museum', 'keraton', 'h-40 lg:h-60 lg:-translate-y-10'],
  ['candi', 'ratu-boko', 'h-40 lg:h-52'],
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
  const perluCek = semua.filter((d) => d.tutup || d.peringatan)

  return (
    <>
      <title>Wisata Jogja</title>
      <Sampul
        foto="sampul-candi"
        posisi="object-top"
        className="min-h-184"
        tindih="h-40 lg:h-28"
        kredit={
          <>
            Foto:{' '}
            <a className="underline underline-offset-3" href="https://commons.wikimedia.org/wiki/File:Kemegahan_Candi_Plaosan.jpg" target="_blank" rel="noreferrer">
              Candi Plaosan
            </a>
            , Yasuspade,{' '}
            <a className="underline underline-offset-3" href={urlLisensi('CC BY-SA 4.0')} target="_blank" rel="license noreferrer">
              CC BY-SA 4.0
            </a>
            , dipotong
          </>
        }
      >
        <h1 className="mt-40 max-w-4xl text-[2.6rem] text-white sm:mt-44 sm:text-6xl lg:text-7xl">
          Mau jalan-jalan <span className="whitespace-nowrap">ke mana</span> di Jogja?
        </h1>
        <p className="mt-5 max-w-xl text-lg">
          {semua.length} pantai, candi, wisata alam, museum, wisata kota, tempat rekreasi, tempat makan, dan tempat oleh-oleh di Jogja dan sekitarnya.
        </p>
        <Link
          to="/jelajah"
          className="mt-7 inline-flex min-h-12 items-center rounded-full bg-white px-7 font-semibold text-tinta hover:bg-kabut"
        >
          Lihat semua tempat
        </Link>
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

      <section className="mt-20 overflow-hidden">
        <Deret
          key={saring ?? 'semua'}
          label="tempat pilihan"
          className="items-start gap-5"
          kepala={
            <>
              <h2 className="text-3xl sm:text-4xl">Tempat terkenal untuk memulai</h2>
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
          {terpilih.map((d) => (
            <li key={d.kategori + d.slug} className="w-[74%] shrink-0 snap-start sm:w-72 lg:w-[calc((min(100%,72rem)-3rem-2.5rem)/3.3)]">
              <Kartu data={d} rasio="aspect-square" tampilKategori={!saring} />
            </li>
          ))}
        </Deret>
        <div className="wadah mt-8">
          <Link to={saring ? `/${saring}` : '/jelajah'} className="tombol-garis">
            Lihat semua {saring ? `${perKategori[saring].length} ${sebutan[saring]}` : `${semua.length} tempat`}
          </Link>
        </div>
      </section>

      <section className="mt-24 overflow-hidden">
        <Deret
          label="contoh rencana"
          kepala={
            <>
              <h2 className="text-3xl sm:text-4xl">Contoh rencana perjalanan</h2>
              <p className="mt-2 max-w-prose text-redup">Pilih satu, lalu ubah tempat, urutan, dan jamnya sesukamu.</p>
            </>
          }
        >
          {contohRencana(peta).map((c) => (
            <li key={c.judul} className="w-[84%] shrink-0 snap-start sm:w-80 lg:w-[calc((min(100%,72rem)-3rem-2.5rem)/3.3)]">
              <KartuContoh contoh={c} peta={peta} />
            </li>
          ))}
        </Deret>
      </section>

      <section className="mt-24 bg-linear-to-b from-white via-kabut to-kabut pb-20">
        <div className="wadah">
          <h2 className="text-center text-3xl sm:text-5xl">Yang bisa kamu cek di tiap tempat</h2>
          <ul className="mt-10 grid divide-y divide-langit/50 border-y border-langit/50 md:grid-cols-3 md:divide-x md:divide-y-0">
            {isiHalaman.map((b) => (
              <li key={b.judul} className="py-7 md:px-8">
                <span className="grid size-12 place-items-center rounded-full border border-garis bg-white text-aksen">
                  <Ikon nama={b.ikon} />
                </span>
                <h3 className="mt-4 text-xl">{b.judul}</h3>
                <p className="mt-1.5 text-redup">{b.ket}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-20 overflow-hidden">
          <Deret
            label="tempat yang perlu dicek"
            kepala={
              <>
                <h2 className="text-3xl sm:text-4xl">Cek dulu sebelum ke sini</h2>
                <p className="mt-2 text-redup">{perluCek.length} tempat sedang tutup atau punya peringatan, per {teksDicek}.</p>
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
        </div>

        <div className="wadah mt-24 text-center">
          <h2 className="mx-auto max-w-2xl text-3xl sm:text-5xl">Masih bingung mau ke mana?</h2>
          <p className="mx-auto mt-4 max-w-lg text-redup">
            Biar dipilihkan satu tempat yang jalannya mudah dan tidak sedang punya peringatan.
          </p>
          <button type="button" onClick={() => pilihAcak()} className="tombol mt-6">
            Pilihkan satu tempat
          </button>
          <ul className="mt-10 grid grid-cols-2 items-end gap-3 sm:grid-cols-3 lg:mt-20 lg:grid-cols-5 lg:gap-5">
            {ajakan.map(([k, s, tinggi], i) => {
              const d = cariTempat(k, s)!
              return (
                <li key={s} className={`${i === 4 ? 'hidden lg:block' : i === 3 ? 'sm:hidden lg:block' : ''}`}>
                  <Link to={tautan(d)} className={`relative block overflow-hidden rounded-2xl ${tinggi}`}>
                    <img src={urlFoto(d.foto[0].file, true)} alt="" loading="lazy" className="size-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-tinta/85 to-transparent px-3 pt-10 pb-3 text-left font-semibold text-white">
                      {d.pendek}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </>
  )
}
