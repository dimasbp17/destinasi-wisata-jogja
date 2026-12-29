import { Link, useLocation, useParams } from 'react-router-dom'
import { useBerangkat, useRute } from '../komponen/Berangkat'
import { daftarTerakhir } from '../komponen/daftarTerakhir'
import CaraKeSana from '../komponen/CaraKeSana'
import DaftarSumber from '../komponen/DaftarSumber'
import Ikon, { type NamaIkon } from '../komponen/Ikon'
import Kartu from '../komponen/Kartu'
import Keterangan from '../komponen/Keterangan'
import KunjunganSaya from '../komponen/KunjunganSaya'
import PetaDetail from '../komponen/PetaDetail'
import TombolBagikan from '../komponen/TombolBagikan'
import PembukaTempat, { altFoto, fotoPembuka, KreditFoto } from '../komponen/PembukaTempat'
import TeksRapi from '../komponen/TeksRapi'
import { TombolRencana } from '../komponen/Rencana'
import PrakiraanCuaca from '../komponen/PrakiraanCuaca'
import StatusAkses from '../komponen/StatusAkses'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'
import { formatKm, sebutan, tautan, terdekatDari, urlFoto, type Destinasi, type Foto, type Kategori } from '../data'
import { angkutanUmum } from '../data/akses'
import { dataLama, teksDicek } from '../data/musiman'
import { usePilihAcak } from '../komponen/usePilihAcak'
import TidakAda from './TidakAda'

export default function Detail({ kategori }: { kategori: Kategori }) {
  const { titik, semua, perKategori, cari } = useBerangkat()
  const d = cari(kategori, useParams().slug)
  const rute = useRute(d)
  const { state } = useLocation()
  const pilihAcak = usePilihAcak()
  if (!d) return <TidakAda />
  const nomor = perKategori[kategori].indexOf(d)
  const sebelum = perKategori[kategori][nomor - 1]
  const sesudah = perKategori[kategori][nomor + 1]
  const pantai = kategori === 'pantai'
  const kuliner = kategori === 'kuliner'
  const olehOleh = kategori === 'oleh-oleh'
  const asal = daftarTerakhir()
  const kembali = asal && ['/jelajah', `/${kategori}`].includes(asal.pathname) ? asal : { pathname: `/${kategori}`, search: '' }
  const umum = angkutanUmum(d)
  const fotoLain = d.foto.filter((f) => f !== fotoPembuka(d))
  // "Rp25–30 ribu/kotak" ditulis terpisah supaya harganya tidak patah.
  const [, harga, satuan] = /^(.*?)(?:\/([a-z]+))?$/.exec(d.retribusi)!
  const barisRute: [string, string][] = []
  if (titik)
    barisRute.push([
      'Rute',
      rute === 'memuat' ? 'Memuat rute…' : rute === 'gagal' || !rute ? 'Rute gagal dimuat. Buka lewat Google Maps saja.' : rute.jalan,
    ])
  if (d.catatanRute) barisRute.push(['Catatan rute', d.catatanRute])

  return (
    <article>
      <title>{`${d.nama} | Wisata Jogja`}</title>
      <PembukaTempat key={d.slug} data={d}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            className="-ml-1 inline-flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
            to={kembali}
            state={{ pulihkan: true }}
          >
            <Ikon nama="kiri" />
            {kembali.search ? 'Kembali ke hasil saringan' : kembali.pathname === '/jelajah' ? 'Semua tempat' : `Semua ${sebutan[kategori]}`}
          </Link>
          {state?.acak && (
            <button type="button" className="tombol" onClick={() => pilihAcak(d)}>
              Pilihkan lagi
            </button>
          )}
        </div>
      </PembukaTempat>

      {(d.tutup || d.peringatan) && (
        <div className="bg-awas text-white">
          <div className="wadah space-y-3 py-5 text-lg font-semibold">
            {[d.tutup, d.peringatan].map(
              (t) =>
                t && (
                  <p key={t} className="flex max-w-4xl gap-3">
                    <Ikon nama="awas" className="mt-0.5 size-6 shrink-0" />
                    {t}
                  </p>
                ),
            )}
          </div>
        </div>
      )}

      <div className="wadah">
        {dataLama && (
          <p className="mt-6 max-w-prose text-redup">
            Info di halaman ini terakhir dicek {teksDicek}. Harga, jam buka, dan kondisi jalannya bisa sudah berubah.
          </p>
        )}

        <div className="mt-10 grid items-start gap-10 lg:mt-16 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <aside
            className="overflow-hidden rounded-3xl border border-garis bg-white shadow-[0_24px_60px_-32px_rgb(22_26_43/0.35)] lengket lg:order-2"
            aria-label="Info singkat"
          >
            <div className="p-5 sm:p-6">
              <p className="text-base text-redup">{pantai ? 'Retribusi' : kuliner ? 'Makan per orang' : olehOleh ? 'Harga' : 'Tiket'}</p>
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-judul text-3xl leading-tight font-extrabold tracking-tight">{harga}</span>
                {satuan && <span className="text-redup">per {satuan}</span>}
              </p>
              <ul className="mt-4 divide-y divide-garis border-y border-garis">
                {d.jenis && (
                  <Info ikon={kategori} ket={kategori === 'candi' ? 'Corak' : undefined}>
                    {d.jenis}
                  </Info>
                )}
                <Info ikon="mobil" ket={d.mobil.singkat && (pantai ? `Dari parkiran: ${d.mobil.singkat}` : d.mobil.singkat)}>
                  <StatusAkses data={d} />
                </Info>
                {umum.ringkas && <Info ikon="bus">{umum.ringkas}</Info>}
                <Info ikon="pin" ket={d.km !== undefined && `± ${d.menit} menit tanpa macet`}>
                  {d.km !== undefined ? (
                    <span className="text-aksen">{formatKm(d.km)} dari titikmu</span>
                  ) : titik ? (
                    'Menghitung jarak…'
                  ) : (
                    <button type="button" className="tautan -my-2.5 min-h-11 cursor-pointer" onClick={bukaTitikBerangkat}>
                      Cek jarak dari tempatmu
                    </button>
                  )}
                </Info>
              </ul>
              <a href={d.maps} target="_blank" rel="noreferrer" className="tombol mt-5 w-full">
                Buka rute di Google Maps
              </a>
              <TombolRencana data={d} lebar className="mt-2 w-full" />
              <TombolBagikan key={d.slug} data={d} className="mt-2 w-full" />
            </div>
            <PetaDetail key={d.slug} data={d} rute={rute} />
          </aside>

          <div className="min-w-0">
            <p className="text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{d.deskripsi}</p>
            {d.abad && <p className="mt-3 text-redup">Perkiraan masa pembangunan: {d.abad.toLowerCase()}.</p>}

            <div className="mt-10 grid gap-8 border-t border-garis pt-8 md:grid-cols-2">
              <Butir judul="Kelebihan" isi={d.kelebihan} />
              <Butir judul="Kekurangan" isi={d.kekurangan} awas />
            </div>

            <section className="mt-10 rounded-2xl bg-awas-muda p-6">
              <h2 className="text-xl text-awas">{pantai ? 'Keamanan' : 'Perhatikan'}</h2>
              <p className="mt-2 max-w-prose">{d.keamanan}</p>
            </section>

            {!pantai && (
              <section className="mt-14">
                <h2 className="text-3xl font-extrabold tracking-[-0.03em]">Akses untuk anak, lansia, dan difabel</h2>
                <p className="mt-3 max-w-prose">{d.ramah ?? <span className="text-redup">Belum ada datanya. Tanyakan dulu ke pengelola.</span>}</p>
              </section>
            )}

            {fotoLain.map((f) => (
              <FotoLain key={f.file} data={d} foto={f} />
            ))}

            <PrakiraanCuaca data={d} />

            <KunjunganSaya data={d} />

            <section className="mt-14">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em]">Cara ke sana</h2>
              <CaraKeSana data={d} />
              <Keterangan
                isi={[
                  ...barisRute,
                  ['Kondisi jalan', d.mobil.jalan],
                  ['Parkiran mobil', d.mobil.parkiran],
                  ['Dari parkiran', d.mobil.jalanKaki],
                  ...(d.akses ? ([['Petunjuk lain', d.akses]] as [string, string][]) : []),
                  ['Koordinat', `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`],
                ]}
              />
            </section>

            <section className="mt-14">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em]">Biaya dan jam buka</h2>
              <Keterangan
                isi={[
                  ['Jam buka', d.jam],
                  [kuliner ? 'Harga menu' : olehOleh ? 'Harga barang' : 'Tiket masuk', d.tiket],
                  ['Tarif parkir', d.parkir],
                ]}
              />
            </section>

            {d.kabar && (
              <section className="mt-14">
                <h2 className="text-3xl font-extrabold tracking-[-0.03em]">Kabar terbaru</h2>
                <div className="mt-4">
                  <TeksRapi teks={d.kabar} />
                </div>
              </section>
            )}

            <div className="mt-14 grid gap-8 md:grid-cols-2">
              <Butir judul={kuliner ? 'Menu' : olehOleh ? 'Yang bisa dicari' : 'Aktivitas'} isi={d.aktivitas} />
              <Butir judul="Fasilitas" isi={d.fasilitas} />
              <Butir judul="Tips" isi={d.tips} />
            </div>

            <DaftarSumber sumber={d.sumber} />
          </div>
        </div>

        <section className="mt-20 lg:mt-28">
          <h2 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl">Tempat lain di dekatnya</h2>
          <ul className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {terdekatDari(d, semua, 3).map((l) => (
              <li key={l.slug}>
                <Kartu data={l} tampilKategori />
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label={`Urutan ${sebutan[kategori]}`} className="mt-20 grid gap-x-10 border-t border-garis sm:grid-cols-2">
          {sebelum && <Urutan label={titik ? 'Lebih dekat' : 'Sebelumnya'} data={sebelum} />}
          {sesudah && <Urutan label={titik ? 'Lebih jauh' : 'Berikutnya'} data={sesudah} className="sm:col-start-2 sm:text-right" />}
        </nav>
      </div>
    </article>
  )
}

/** Foto lain di sela tulisan, dengan bentuk aslinya. */
function FotoLain({ data: d, foto: f }: { data: Destinasi; foto: Foto }) {
  return (
    <figure className="mt-12">
      <img
        src={urlFoto(f.file)}
        alt={altFoto(d, f)}
        width={f.lebar}
        height={f.tinggi}
        loading="lazy"
        className="max-h-140 w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-sm text-redup">
        <KreditFoto data={d} foto={f} />
      </figcaption>
    </figure>
  )
}

/** Satu baris berikon di kartu info singkat. */
function Info({ ikon, ket, children }: { ikon: NamaIkon; ket?: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 py-3">
      <Ikon nama={ikon} className="mt-0.5 size-6 text-redup" />
      <div className="min-w-0 leading-snug">
        <p className="font-semibold">{children}</p>
        {ket && <p className="mt-0.5 text-base text-redup first-letter:uppercase">{ket}</p>}
      </div>
    </li>
  )
}

function Urutan({ label, data: d, className = '' }: { label: string; data: Destinasi; className?: string }) {
  return (
    <Link to={tautan(d)} className={`group block py-6 ${className}`}>
      <span className="block text-redup">{label}</span>
      <span className="mt-1 block font-judul text-2xl leading-tight font-extrabold tracking-[-0.03em] underline-offset-4 group-hover:underline sm:text-3xl">
        {d.nama}
      </span>
    </Link>
  )
}

function Butir({ judul, isi, awas = false }: { judul: string; isi: string[]; awas?: boolean }) {
  return (
    <section>
      <h2 className={`text-2xl ${awas ? 'text-awas' : ''}`}>{judul}</h2>
      {isi.length > 0 ? (
        <ul className={`daftar mt-3 ${awas ? 'marker:text-awas' : ''}`}>
          {isi.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-redup">Belum ada datanya.</p>
      )}
    </section>
  )
}
