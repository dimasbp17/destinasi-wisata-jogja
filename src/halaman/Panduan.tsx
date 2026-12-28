import DaftarSumber from '../komponen/DaftarSumber'
import { umum } from '../data'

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
    teks: 'Jarak dihitung dengan OSRM di atas data OpenStreetMap, dan titik berangkat bawaannya Tugu Jogja. Ketelitiannya sekitar 100 m. Kalau titiknya diganti, semuanya dihitung ulang dengan cara yang sama. Selisih di bawah 1 km antarpantai jangan dianggap pasti. Waktu tempuh adalah hitungan untuk mobil tanpa macet; sumber wisata umumnya menyebut 1,5–2,5 jam dari Yogyakarta, dan lebih lama saat libur.',
  },
  {
    id: 'akses',
    judul: 'Cara membaca akses',
    teks: 'Status akses adalah penilaian dari gabungan sumber, bukan keterangan resmi. Tanda (peta) berarti jarak garis lurus menurut OpenStreetMap yang belum dicek di lapangan. Kalau tertulis dekat jalan (peta), yang diukur adalah jarak ke jalan mobil, bukan ke parkiran. Akses motor umumnya disimpulkan dari jalan yang sama dengan mobil, kecuali kalau sumbernya menyebut lain. Angkutan umum memakai letak halte dan stasiun di OpenStreetMap, ditambah berita jadwal bus.',
  },
  {
    id: 'cakupan',
    judul: 'Pantai yang belum dimuat',
    teks: 'Masih ada pantai kecil yang belum dimuat karena letak persisnya atau sumbernya belum cukup jelas. Di Gunungkidul misalnya Grigak, Nungguran, Kepek, Ngluwen, Peyuyon, Buron, dan Kajar. Di Bantul misalnya Tanggul Tirto, Pelangi, dan Dewaruci. Di Kulon Progo misalnya Imorenggo dan Garongan.',
  },
]

/** Memecah teks panjang menjadi paragraf pendek, tiga kalimat tiap paragraf. */
function paragraf(teks: string) {
  const kalimat = teks.split(/(?<=[a-z)\d]{2}[.])\s+(?=[A-Z])/)
  const hasil: string[] = []
  for (let i = 0; i < kalimat.length; i += 3) hasil.push(kalimat.slice(i, i + 3).join(' '))
  return hasil
}

export default function Panduan() {
  return (
    <div className="wadah py-10">
      <div className="max-w-prose">
      <title>Tips pantai | Wisata Jogja</title>
      <h1 className="text-3xl sm:text-4xl">Tips sebelum ke pantai</h1>
      <p className="mt-3">Keadaan per 28 Desember 2026, termasuk libur Natal dan tahun baru.</p>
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
          {paragraf(b.teks).map((t) => (
            <p key={t} className="mt-3">
              {t}
            </p>
          ))}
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
