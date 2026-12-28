import { Link, useLocation, useParams } from 'react-router-dom'
import { useBerangkat, useRute } from '../komponen/Berangkat'
import { daftarTerakhir } from '../komponen/daftarTerakhir'
import DaftarSumber from '../komponen/DaftarSumber'
import Ikon from '../komponen/Ikon'
import Kartu from '../komponen/Kartu'
import Keterangan from '../komponen/Keterangan'
import KunjunganSaya from '../komponen/KunjunganSaya'
import PetaDetail from '../komponen/PetaDetail'
import TanpaFoto from '../komponen/TanpaFoto'
import { TombolRencana } from '../komponen/Rencana'
import PrakiraanCuaca from '../komponen/PrakiraanCuaca'
import StatusAkses from '../komponen/StatusAkses'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'
import { formatKm, sebutan, tautan, terdekatDari, urlFoto, type Destinasi, type Kategori } from '../data'
import { aksesMotor, angkutanUmum } from '../data/akses'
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
  const asal = daftarTerakhir()
  const kembali = asal && ['/jelajah', `/${kategori}`].includes(asal.pathname) ? asal : { pathname: `/${kategori}`, search: '' }
  const umum = angkutanUmum(d)
  const barisRute: [string, string][] = []
  if (titik) barisRute.push(['Rute', rute === 'memuat' ? 'Memuat rute…' : rute === 'gagal' || !rute ? 'Rute gagal dimuat. Buka lewat Google Maps saja.' : rute.jalan])
  if (d.catatanRute) barisRute.push(['Catatan rute', d.catatanRute])

  return (
    <article className="wadah py-8">
      <title>{`${d.nama} | Wisata Jogja`}</title>
      <div className="flex flex-wrap gap-2">
        <Link className="tombol-garis pl-4" to={kembali} state={{ pulihkan: true }}>
          <Ikon nama="kiri" />
          {kembali.search ? 'Kembali ke hasil saringan' : kembali.pathname === '/jelajah' ? 'Semua tempat' : `Semua ${sebutan[kategori]}`}
        </Link>
        {state?.acak && (
          <button type="button" className="tombol" onClick={() => pilihAcak(d)}>
            Pilihkan lagi
          </button>
        )}
      </div>
      <h1 className="mt-6 max-w-4xl text-4xl sm:text-6xl">{d.nama}</h1>
      <p className="mt-3 flex items-start gap-2 text-redup">
        <Ikon nama="pin" className="mt-1 size-5" />
        {d.alamat}
      </p>
      {[d.tutup, d.peringatan].map(
        (t) =>
          t && (
            <p key={t} className="mt-4 flex gap-3 rounded-2xl bg-awas px-5 py-3.5 text-lg font-semibold text-white">
              <Ikon nama="awas" className="mt-0.5 size-6" />
              {t}
            </p>
          ),
      )}

      <Galeri data={d} />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_22rem]">
        <aside className="rounded-3xl bg-kabut p-5 sm:p-6 lg:sticky lg:top-24 lg:order-2" aria-label="Info singkat">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
            {d.km !== undefined && (
              <>
                <Ringkas label="Jarak">{formatKm(d.km)}</Ringkas>
                <Ringkas label="Tanpa macet">± {d.menit} menit</Ringkas>
              </>
            )}
            <Ringkas label={pantai ? 'Retribusi' : kuliner ? 'Makan per orang' : 'Tiket'}>{d.retribusi}</Ringkas>
            {d.jenis && <Ringkas label={kategori === 'candi' ? 'Corak' : 'Jenis'}>{d.jenis}</Ringkas>}
            <Ringkas label="Akses" lebar>
              <StatusAkses data={d} />
            </Ringkas>
            {umum.ringkas && (
              <Ringkas label="Angkutan umum" lebar>
                {umum.ringkas}
              </Ringkas>
            )}
            {d.mobil.singkat && (
              <Ringkas label={pantai ? 'Dari parkiran' : 'Catatan akses'} lebar>
                {d.mobil.singkat}
              </Ringkas>
            )}
          </dl>
          <a href={d.maps} target="_blank" rel="noreferrer" className="tombol mt-5 w-full">
            Buka rute di Google Maps
          </a>
          <TombolRencana data={d} lebar className="mt-2 w-full" />
          {!titik && (
            <button type="button" className="tautan mt-2 min-h-11 w-full cursor-pointer" onClick={bukaTitikBerangkat}>
              Cek jarak dari tempatmu
            </button>
          )}
          <div className="mt-4">
            <PetaDetail key={d.slug} data={d} rute={rute} />
          </div>
        </aside>

        <div className="min-w-0">
          <p className="max-w-prose text-lg">{d.deskripsi}</p>
          {d.abad && <p className="mt-3 text-redup">Perkiraan masa pembangunan: {d.abad.toLowerCase()}.</p>}

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="kotak p-6">
              <Butir judul="Kelebihan" isi={d.kelebihan} />
            </div>
            <div className="kotak p-6">
              <Butir judul="Kekurangan" isi={d.kekurangan} awas />
            </div>
          </div>

          <section className="mt-6 rounded-2xl bg-awas-muda p-6">
            <h2 className="text-xl text-awas">{pantai ? 'Keamanan' : 'Perhatikan'}</h2>
            <p className="mt-2 max-w-prose">{d.keamanan}</p>
          </section>

          {!pantai && (
            <section className="mt-10">
              <h2 className="text-2xl">Akses untuk anak, lansia, dan difabel</h2>
              <p className="mt-3 max-w-prose">
                {d.ramah ?? <span className="text-redup">Belum ada datanya. Tanyakan dulu ke pengelola.</span>}
              </p>
            </section>
          )}

          <PrakiraanCuaca data={d} />

          <KunjunganSaya data={d} />

          <section className="mt-10">
            <h2 className="text-2xl">Cara ke sana</h2>
            <Keterangan
              isi={[
                ['Mobil', d.mobil.status],
                ['Motor', aksesMotor(d)],
                ['Angkutan umum', umum.teks],
                ...(d.mobil.saran ? ([['Saran', d.mobil.saran]] as [string, string][]) : []),
                ...barisRute,
                ['Jalan terakhir', d.mobil.jalan],
                ['Parkiran mobil', d.mobil.parkiran],
                [`Parkiran ke ${kategori === 'alam' || kategori === 'kota' || kategori === 'rekreasi' ? 'lokasi' : kuliner ? 'tempat makan' : kategori}`, d.mobil.jalanKaki],
                ...(pantai ? ([['Keterangan lain', d.akses]] as [string, string | null][]) : []),
                ['Koordinat', `${d.lat.toFixed(5)}, ${d.lon.toFixed(5)}`],
              ]}
            />
            {umum.sumber.length > 0 && (
              <p className="mt-3 max-w-prose text-base text-redup">
                Letak halte dan stasiun dari OpenStreetMap, jaraknya garis lurus. Jadwal bisa berubah saat libur. Sumber angkutan:{' '}
                {umum.sumber.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ', '}
                    <a className="tautan" href={s.url} target="_blank" rel="noreferrer">
                      {s.judul}
                    </a>
                  </span>
                ))}
                .
              </p>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-2xl">Biaya dan kabar</h2>
            <Keterangan
              isi={[
                [kuliner ? 'Harga menu' : 'Tiket masuk', d.tiket],
                ['Parkir', d.parkir],
                ['Jam buka', d.jam],
                ['Kabar terbaru', d.kabar],
              ]}
            />
          </section>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <Butir judul={kuliner ? 'Menu' : 'Aktivitas'} isi={d.aktivitas} />
            <Butir judul="Fasilitas" isi={d.fasilitas} />
            <Butir judul="Tips" isi={d.tips} />
          </div>

          <DaftarSumber sumber={d.sumber} />
        </div>
      </div>

      <section className="mt-14">
        <h2 className="text-3xl">Tempat lain di dekatnya</h2>
        <ul className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {terdekatDari(d, semua, 3).map((l) => (
            <li key={l.slug}>
              <Kartu data={l} tampilKategori />
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label={`Urutan ${sebutan[kategori]}`} className="mt-12 flex flex-wrap justify-between gap-3">
        {sebelum ? (
          <Link className="tombol-garis" to={tautan(sebelum)}>
            {titik ? 'Lebih dekat' : 'Sebelumnya'}: {sebelum.nama}
          </Link>
        ) : (
          <span />
        )}
        {sesudah && (
          <Link className="tombol-garis" to={tautan(sesudah)}>
            {titik ? 'Lebih jauh' : 'Berikutnya'}: {sesudah.nama}
          </Link>
        )}
      </nav>
    </article>
  )
}

function Galeri({ data: d }: { data: Destinasi }) {
  if (d.foto.length === 0)
    return (
      <figure className="mt-6">
        <span className="block h-72 overflow-hidden rounded-2xl bg-kabut md:h-112">
          <TanpaFoto data={d} />
        </span>
        <figcaption className="mt-2 text-sm text-redup">
          Belum ada foto berlisensi bebas untuk tempat ini, jadi yang tampil citra satelit tahun 2016. Keadaannya bisa sudah berubah.{' '}
          <a className="tautan" href={d.fotoMaps} target="_blank" rel="noreferrer">
            Lihat foto pengunjung di Google Maps
          </a>
          . Citra:{' '}
          <a className="tautan" href="https://cloudless.eox.at" target="_blank" rel="noreferrer">
            EOxCloudless
          </a>{' '}
          oleh EOX IT Services GmbH (memuat data Copernicus Sentinel 2016 yang diubah), CC BY 4.0, dicerahkan.
        </figcaption>
      </figure>
    )
  return (
    <div className={`mt-6 grid gap-4 ${d.foto.length > 1 ? 'md:grid-cols-[1.8fr_1fr]' : ''}`}>
      {d.foto.map((f, i) => (
        <figure key={f.file}>
          <img
            src={urlFoto(f.file)}
            alt={f.contoh ? `Contoh menu: ${f.judul}` : `${d.nama}: ${f.judul}`}
            width={f.lebar}
            height={f.tinggi}
            className={`w-full rounded-2xl object-cover md:h-112 ${i === 0 ? 'h-72' : 'h-56'}`}
          />
          <figcaption className="mt-2 text-sm text-redup">
            {f.contoh && 'Contoh menu, bukan foto dari tempat ini. '}
            Foto:{' '}
            <a className="tautan" href={f.url} target="_blank" rel="noreferrer">
              {f.judul}
            </a>
            , {f.pembuat}, {f.lisensi}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

function Ringkas({ label, lebar = false, children }: { label: string; lebar?: boolean; children: React.ReactNode }) {
  return (
    <div className={lebar ? 'col-span-2' : ''}>
      <dt className="text-base text-redup">{label}</dt>
      <dd className="font-judul text-xl leading-snug font-bold">{children}</dd>
    </div>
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
