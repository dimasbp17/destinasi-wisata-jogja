import TeksRapi from '../komponen/TeksRapi'
import DaftarSumber from '../komponen/DaftarSumber'
import { umum } from '../data'
import { selama, teksDicek } from '../data/musiman'

const bagian = [
  { id: 'rute', judul: 'Kondisi jalan dan rute', teks: umum.jjls_rute },
  { id: 'nontunai', judul: 'Pembayaran nontunai di Gunungkidul', teks: umum.nontunai },
  { id: 'retribusi', judul: 'Retribusi Gunungkidul', teks: umum.retribusi },
  { id: 'retribusi-barat', judul: 'Retribusi Bantul dan Kulon Progo', teks: umum.retribusi_barat },
  { id: 'parkir', judul: 'Parkir dan pungutan liar di Gunungkidul', teks: umum.parkir_pungli },
  { id: 'gelombang', judul: 'Gelombang dan arus balik di Gunungkidul', teks: umum.gelombang },
  { id: 'gelombang-barat', judul: 'Bahaya laut di Bantul dan Kulon Progo', teks: umum.gelombang_barat },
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
]

export default function Panduan() {
  return (
    <div className="wadah py-10">
      <div className="max-w-prose">
      <title>Tips pantai | Wisata Jogja</title>
      <h1 className="text-3xl sm:text-4xl">Tips sebelum ke pantai</h1>
      <p className="mt-3">Keadaan per {teksDicek}{selama('2027-01-05', ', termasuk libur Natal dan Tahun Baru')}.</p>
      <nav aria-label="Isi panduan" className="mt-5 rounded-2xl bg-kabut p-5">
        <ul className="daftar">
          {bagian.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                className="tautan cursor-pointer py-1 text-left"
                onClick={() => document.getElementById(b.id)?.scrollIntoView()}
              >
                {b.judul}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {bagian.map((b) => (
        <section key={b.id} id={b.id} className="mt-10 scroll-mt-4">
          <h2 className="text-2xl">{b.judul}</h2>
          <div className="mt-3">
            <TeksRapi teks={b.teks} utama batas={99} />
          </div>
        </section>
      ))}
      <p className="mt-8">
        <a
          className="tombol"
          href="https://maritim.bmkg.go.id/cuaca/perairan/perairan-gunungkidul"
          target="_blank"
          rel="noreferrer"
        >
          Cek prakiraan laut BMKG
        </a>
      </p>
      <DaftarSumber sumber={umum.sumber} />
      </div>
    </div>
  )
}
