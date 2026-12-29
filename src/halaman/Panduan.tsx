import { Link } from 'react-router-dom'
import DaftarSumber from '../komponen/DaftarSumber'
import FotoLain from '../komponen/FotoLain'
import Sampul from '../komponen/Sampul'
import TeksRapi from '../komponen/TeksRapi'
import { useBerangkat } from '../komponen/Berangkat'
import { tautan, umum } from '../data'
import { selama, teksDicek } from '../data/musiman'

type Bagian = { id: string; judul: string; teks: string }

// Bahaya laut didahulukan karena menyangkut keselamatan.
const kelompok: { judul: string; isi: Bagian[] }[] = [
  {
    judul: 'Laut',
    isi: [
      { id: 'gelombang', judul: 'Gelombang dan arus balik di Gunungkidul', teks: umum.gelombang },
      { id: 'gelombang-barat', judul: 'Bahaya laut di Bantul dan Kulon Progo', teks: umum.gelombang_barat },
    ],
  },
  {
    judul: 'Jalan dan biaya',
    isi: [
      { id: 'rute', judul: 'Kondisi jalan dan rute', teks: umum.jjls_rute },
      { id: 'nontunai', judul: 'Pembayaran nontunai di Gunungkidul', teks: umum.nontunai },
      { id: 'retribusi', judul: 'Retribusi Gunungkidul', teks: umum.retribusi },
      { id: 'retribusi-barat', judul: 'Retribusi Bantul dan Kulon Progo', teks: umum.retribusi_barat },
      { id: 'parkir', judul: 'Parkir dan pungutan liar di Gunungkidul', teks: umum.parkir_pungli },
    ],
  },
  {
    judul: 'Info di web ini',
    isi: [
      {
        id: 'jarak',
        judul: 'Cara membaca jarak dan waktu',
        teks: 'Jarak dan waktu dihitung dari titik berangkatmu, untuk mobil tanpa macet. Selama titiknya belum diisi, jaraknya tidak tampil dan daftarnya urut abjad. Dari Kota Jogja ke pantai umumnya 1,5–2,5 jam, dan lebih lama saat libur. Selisih di bawah 1 km antarpantai jangan dianggap pasti. Hitungannya memakai OSRM dan peta OpenStreetMap.',
      },
      {
        id: 'akses',
        judul: 'Cara membaca akses',
        teks: 'Status akses kami nilai dari beberapa sumber, jadi bukan keterangan resmi. Tulisan "di peta" berarti jaraknya diukur di peta dan belum dicek langsung. Kalau yang tertulis jarak ke jalan mobil, parkirannya bisa lebih jauh. Akses motor kami anggap sama dengan mobil, kecuali ada sumber yang menulis lain. Letak halte dan stasiun diambil dari OpenStreetMap, dan jadwal bus dari berita.',
      },
      {
        id: 'cakupan',
        judul: 'Pantai yang belum dimuat',
        teks: 'Sebagian pantai kecil belum dimuat karena letaknya atau sumbernya belum jelas. Di Gunungkidul misalnya Grigak, Nungguran, Kepek, Ngluwen, Peyuyon, Buron, dan Kajar. Di Bantul misalnya Tanggul Tirto, Pelangi, dan Dewaruci. Di Kulon Progo misalnya Imorenggo dan Garongan.',
      },
    ],
  },
]

export default function Panduan() {
  const { cari } = useBerangkat()
  const pembuka = cari('pantai', 'ngrenehan')!
  const sela = cari('pantai', 'krakal')!
  return (
    <>
      <title>Tips pantai | Wisata Jogja</title>
      <Sampul
        foto={pembuka.foto[0].file}
        className="min-h-128 lg:min-h-[min(80svh,44rem)]"
        tindih="h-3"
        kredit={
          <Link className="underline underline-offset-3" to={tautan(pembuka)}>
            Foto: {pembuka.nama}
          </Link>
        }
      >
        <h1 className="max-w-4xl text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] text-white sm:text-7xl lg:text-[5.5rem]">
          Tips sebelum ke pantai
        </h1>
        <p className="mt-4 max-w-2xl text-lg">
          Keadaan per {teksDicek}
          {selama('2027-01-05', ', termasuk libur Natal dan Tahun Baru')}.
        </p>
      </Sampul>

      <div className="wadah mt-10 grid items-start gap-x-16 gap-y-12 lg:mt-16 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <nav aria-label="Isi panduan" className="lengket">
          {kelompok.map((k) => (
            <div key={k.judul} className="mb-5">
              <p className="font-judul text-lg font-bold">{k.judul}</p>
              <ul className="mt-1">
                {k.isi.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      className="min-h-11 w-full cursor-pointer py-1.5 text-left text-base leading-snug text-redup underline-offset-4 hover:text-aksen-tua hover:underline lg:min-h-0"
                      onClick={() => document.getElementById(b.id)?.scrollIntoView()}
                    >
                      {b.judul}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="min-w-0">
          {kelompok.map((k, i) => (
            <div key={k.judul} className={i ? 'mt-20' : ''}>
              {k.isi.map((b, n) => (
                <section key={b.id} id={b.id} className={`scroll-mt-6 ${n ? 'mt-14 border-t border-garis pt-10' : ''}`}>
                  <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">{b.judul}</h2>
                  <div className="mt-5 max-w-prose">
                    <TeksRapi teks={b.teks} utama batas={99} />
                  </div>
                </section>
              ))}
              {i === 0 && (
                <>
                  <p className="mt-8">
                    <a className="tombol" href="https://maritim.bmkg.go.id/cuaca/perairan/perairan-gunungkidul" target="_blank" rel="noreferrer">
                      Cek prakiraan laut BMKG
                    </a>
                  </p>
                  <FotoLain data={sela} foto={sela.foto[0]} />
                </>
              )}
            </div>
          ))}
          <DaftarSumber sumber={umum.sumber} />
        </div>
      </div>
    </>
  )
}
