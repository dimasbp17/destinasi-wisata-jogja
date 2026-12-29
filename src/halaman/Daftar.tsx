import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { kunci } from '../data/osrm'
import { useBerangkat } from '../komponen/Berangkat'
import Kartu from '../komponen/Kartu'
import Ikon from '../komponen/Ikon'
import PetaHasil from '../komponen/PetaHasil'
import Pilihan from '../komponen/Pilihan'
import { useRencana } from '../komponen/Rencana'
import Sampul from '../komponen/Sampul'
import { catatDaftar } from '../komponen/daftarTerakhir'
import { cocokAkses, levelAkses, opsiAkses } from '../data/akses'
import { selama } from '../data/musiman'
import { bukaHariIni, jamPasti, sekarangWib } from '../data/jam'
import TabKategori from '../komponen/TabKategori'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'
import { labelContoh, sebutan, tautan, type Destinasi, type Kategori } from '../data'

/** Foto pembuka tiap halaman, diambil dari foto tempat yang disebut. */
export const sampul: Record<Kategori | 'semua', { foto: string; dari: [Kategori, string]; posisi?: string }> = {
  semua: { foto: 'alam-kaliadem-1', dari: ['alam', 'kaliadem'], posisi: 'object-[50%_60%]' },
  pantai: { foto: 'sampul-pantai', dari: ['pantai', 'drini'] },
  candi: { foto: 'candi-ratu-boko-1', dari: ['candi', 'ratu-boko'] },
  alam: { foto: 'sampul-alam', dari: ['alam', 'puncak-suroloyo'] },
  museum: { foto: 'museum-vredeburg-1', dari: ['museum', 'vredeburg'] },
  kota: { foto: 'kota-tamansari-1', dari: ['kota', 'tamansari'] },
  kuliner: { foto: 'kuliner-sate-klathak-pak-pong-1', dari: ['kuliner', 'sate-klathak-pak-pong'] },
  'oleh-oleh': { foto: 'oleh-oleh-geplak-mbok-tumpuk-1', dari: ['oleh-oleh', 'geplak-mbok-tumpuk'] },
  rekreasi: { foto: 'rekreasi-heha-sky-view-1', dari: ['rekreasi', 'heha-sky-view'] },
}

export const isi: Record<Kategori | 'semua', { judul: string; ket: string; contoh: string; penting?: ReactNode[]; catatan?: string }> = {
  semua: {
    judul: 'Semua tempat',
    contoh: 'Drini, senja, berkemah',
    ket: 'Pantai, candi, wisata alam, museum, wisata kota dan budaya, tempat rekreasi, tempat makan, serta tempat oleh-oleh.',
  },
  pantai: {
    judul: 'Pantai di Jogja',
    contoh: 'Drini, snorkeling, gazebo',
    ket: 'Pantai di Kulon Progo, Bantul, dan Gunungkidul.',
    penting: [
      'Di Gunungkidul, bawa QRIS atau uang elektronik, dan uang tunai juga. Tujuh pos retribusi sudah nontunai, sebagian masih uji coba.',
      selama('2027-01-05', 'Kelok 23 (dulu Kelok 18) ditutup selama libur Natal dan Tahun Baru.', 'Kelok 23 (dulu Kelok 18) ditutup saat libur akhir 2026 dan belum pasti sudah dibuka. Cek dulu sebelum lewat sana.'),
      'Jangan berenang di pantai Bantul dan Kulon Progo. Di Gunungkidul pun hampir semua pantai punya arus balik, jadi ikuti arahan petugas.',
      <Link className="tautan font-bold" to="/panduan">
        Baca tips lengkap
      </Link>,
    ],
    catatan:
      'Harga tiket per orang menurut tarif resmi: Gunungkidul sejak Januari 2024, Bantul sejak Juli 2026, dan Kulon Progo menurut peraturan daerah 2026. Tanda * berarti diambil dari situs wisata karena tidak ada di daftar resmi.',
  },
  candi: {
    judul: 'Candi di Jogja',
    contoh: 'Prambanan, relief, senja',
    ket: 'Candi Hindu dan Buddha, semuanya di Sleman.',
    penting: [
      'Jalan ke Candi Ijo curam dan berkelok tajam setelah Tebing Breksi.',
      'Candi Kalasan mungkin masih tertutup perancah pemugaran, seperti pada foto 31 Mei 2026.',
      'Kunjungan ke Prambanan pada hari Senin bisa dibatasi di area taman. Tanyakan dulu kalau datang hari itu.',
    ],
    catatan:
      'Harga untuk satu orang dewasa dari dalam negeri. Tanda ± berarti dibulatkan dari tarif resmi. Tiket Prambanan sudah termasuk Candi Sewu, Lumbung, dan Bubrah di kompleks yang sama.',
  },
  alam: {
    judul: 'Wisata alam di Jogja',
    contoh: 'air terjun, matahari terbit, jip',
    ket: 'Gunung, gua, air terjun, dan hutan di Sleman, Bantul, Gunungkidul, dan Kulon Progo.',
    penting: [
      'Longsor di Samigaluh pada 18 Desember 2026 menewaskan 2 wisatawan. Jalurnya sudah dibuka lagi, tetapi tunda ke Kebun Teh Nglinggo dan Puncak Suroloyo kalau hujan deras.',
      'Merapi berstatus Siaga per 28 Desember 2026. Bunker Kaliadem dan Bukit Klangon hanya sekitar 4–5 km dari puncak, jadi cek info BPPTKG (pemantau Merapi) dulu.',
      'Ke Mangunan, hindari Jalan Cinomati yang curam. Lewat Jalan Wonosari, pelan-pelan di km 15,5 karena jalannya menyempit akibat longsor 21 Desember 2026.',
      'Susur gua dan main di sungai bisa dihentikan mendadak saat hujan. Hubungi pengelola pada pagi hari.',
    ],
    catatan:
      'Harga untuk satu orang dewasa dari dalam negeri dan belum termasuk wahana, kecuali tertulis lain. Walau belum ada kabar tutup, pastikan dulu sebelum berangkat.',
  },
  museum: {
    judul: 'Museum di Jogja',
    contoh: 'wayang, pesawat, batik',
    ket: 'Museum di Kota Yogyakarta, Sleman, dan Bantul.',
    penting: [
      'Banyak museum tutup hari Senin, dan sebagian juga tutup hari Minggu atau tanggal merah. Cek jam buka di halaman tiap museum.',
      selama(
        '2027-01-04',
        'Museum Affandi dikabarkan tutup sementara sampai 4 Januari 2027 (Popmama, 6 Desember 2026). Belum ada pengumuman resminya, jadi hubungi museumnya dulu.',
        'Museum Affandi dikabarkan tutup sampai 4 Januari 2027. Pastikan sudah buka lagi sebelum berangkat.',
      ),
      'Merapi berstatus Siaga per 28 Desember 2026. Cek info BPPTKG (pemantau Merapi) sebelum ke Ullen Sentalu, Museum Gunungapi Merapi, dan Sisa Hartaku.',
      selama(
        '2027-01-05',
        'Kawasan Malioboro dan Keraton macet selama libur Natal dan Tahun Baru, dan jalannya bisa ditutup sewaktu-waktu pada malam Tahun Baru.',
        'Kawasan Malioboro dan Keraton macet saat libur panjang.',
      ),
    ],
    catatan:
      'Harga untuk satu orang dewasa dari dalam negeri. Tanda ± berarti perkiraan. Walau belum ada kabar tutup, pastikan dulu sebelum berangkat.',
  },
  kota: {
    judul: 'Kota dan budaya',
    contoh: 'batik, gerabah, malam',
    ket: 'Tugu, pasar, bangunan lama, desa wisata, kampung kerajinan, makam raja, dan tempat ziarah di Daerah Istimewa Yogyakarta.',
    penting: [
      selama(
        '2027-01-05',
        'Selama libur Natal dan Tahun Baru, mobil bisa dilarang masuk Malioboro pukul 17.00–22.00. Pada malam Tahun Baru, jalan di sekitar Tugu dan Titik Nol bisa ditutup sewaktu-waktu.',
      ),
      'Di sekitar Malioboro, langsung menuju kantong parkir resmi seperti Senopati, Pabringan, atau Ketandan. Taman Parkir Abu Bakar Ali yang lama sudah tidak dipakai.',
      'Makam Imogiri hanya buka Senin, Jumat, dan Minggu, sekitar tiga jam sehari (detik, November 2025). Jadwal Makam Kotagede belum pasti, jadi tanyakan dulu.',
      'Masuk ke bagian dalam makam raja wajib memakai busana Jawa.',
    ],
    catatan:
      'Harga untuk satu orang dewasa dari dalam negeri. Tanda ± berarti perkiraan. "Gratis" berarti tidak ada tiket kawasan, sedangkan parkir, kelas, dan paket tetap berbayar. Walau belum ada kabar tutup, pastikan dulu sebelum berangkat.',
  },
  kuliner: {
    judul: 'Kuliner',
    contoh: 'gudeg, sate, lesehan',
    ket: 'Warung dan tempat makan khas di Kota Yogyakarta, Sleman, Bantul, Kulon Progo, dan Gunungkidul.',
    penting: [
      selama(
        '2027-01-05',
        'Kebanyakan warung belum mengumumkan jam khusus libur Natal dan Tahun Baru. Telepon atau cek akun warungnya dulu, apalagi kalau jauh.',
        'Telepon atau cek akun warungnya dulu, apalagi kalau jauh.',
      ),
      'Banyak warung tutup saat dagangannya habis, kadang jauh sebelum jam tutup.',
      'Sebagian harga berasal dari beberapa tahun lalu. Tanyakan harga lauk sebelum mengambil atau memesan.',
      'Banyak warung punya cabang atau nama yang mirip. Cocokkan alamatnya sebelum berangkat.',
    ],
    catatan:
      'Harga di kartu adalah perkiraan makan satu orang, kecuali tertulis per paket atau per bungkus. Foto berlabel "Contoh menu" menunjukkan jenis makanannya, bukan foto dari warung itu.',
  },
  'oleh-oleh': {
    judul: 'Oleh-oleh khas Jogja',
    contoh: 'bakpia, batik, geplak',
    ket: 'Toko bakpia, camilan khas, batik, dan suvenir di Kota Yogyakarta, Sleman, Bantul, dan Gunungkidul.',
    penting: [
      selama(
        '2027-01-05',
        'Penjualan bakpia di Ngampilan naik sekitar dua kali lipat selama libur Natal dan Tahun Baru (Harian Jogja, 28 Desember 2026). Siapkan waktu lebih kalau membeli menjelang pulang.',
      ),
      'Bakpia basah biasanya hanya tahan 4–5 hari. Beli di akhir perjalanan dan cek tanggal kedaluwarsanya.',
      'Banyak toko punya nama yang mirip dan beberapa cabang. Cocokkan alamatnya sebelum berangkat.',
      <>
        Tempat belanja lain ada di kategori Kota, seperti{' '}
        <Link className="tautan font-bold" to="/kota/pasar-beringharjo">
          Pasar Beringharjo
        </Link>
        ,{' '}
        <Link className="tautan font-bold" to="/kota/kotagede">
          Kotagede
        </Link>
        , dan{' '}
        <Link className="tautan font-bold" to="/kota/kasongan">
          Kasongan
        </Link>
        .
      </>,
    ],
    catatan:
      'Harga di kartu adalah harga barangnya per kotak, bungkus, atau potong, bukan tiket masuk. Harganya bisa berubah, jadi cek tahunnya di halaman tiap toko. Foto berlabel "Contoh produk" menunjukkan jenis barangnya, bukan foto dari toko itu.',
  },
  rekreasi: {
    judul: 'Tempat rekreasi',
    contoh: 'satwa, kolam, senja',
    ket: 'Kebun binatang, taman bermain, dan tempat melihat pemandangan di Kota Yogyakarta, Sleman, Bantul, dan Gunungkidul.',
    penting: [
      'Harga dan jam buka sering berubah saat libur sekolah dan Tahun Baru. Cek akun resmi tempatnya sebelum berangkat.',
      'Jalan Wonosari km 15,5 di Piyungan menyempit karena longsor 21 Desember 2026. Jalur ini dipakai ke Bukit Bintang dan HeHa Sky View.',
      'Tanjakan Paralayang menuju Obelix Sea View curam, dan pernah ada mobil yang tidak kuat menanjak.',
      'Merapi berstatus Siaga per 28 Desember 2026. Cek info BPPTKG (pemantau Merapi) sebelum ke The Lost World Castle, Suraloka, dan Bhumi Merapi.',
    ],
    catatan:
      'Harga untuk satu orang dan belum termasuk wahana, kecuali tertulis lain. Tanda ± berarti perkiraan. Walau belum ada kabar tutup, pastikan dulu sebelum berangkat.',
  },
}

const unik = (nilai: (string | null | undefined)[]) => [...new Set(nilai.filter((n): n is string => !!n))]
const opsi = (semua: string, nilai: string[]) => [
  { nilai: '', label: semua },
  ...nilai.map((n) => ({ nilai: n, label: n })),
]

/**
 * Menandai kartu yang tampil besar di desktop. Dua tempat berurutan yang sama-sama punya foto mengisi satu baris,
 * berselang dengan baris berisi tiga kartu biasa. Urutan daftarnya tidak berubah.
 */
function barisBesar(hasil: Destinasi[]) {
  const besar: boolean[] = []
  while (besar.length < hasil.length) {
    const i = besar.length
    const bisa = !besar[i - 1] && hasil[i].foto[0] && hasil[i + 1]?.foto[0]
    besar.push(...(bisa ? [true, true] : [false, false, false]))
  }
  return besar
}

/** Kata pencarian yang di data ditulis dengan kata lain. */
const padanan: Record<string, string[]> = {
  camping: ['berkemah'],
  kemping: ['berkemah'],
  sunrise: ['matahari terbit'],
  sunset: ['matahari terbenam', 'senja'],
  senja: ['matahari terbenam'],
  'matahari terbenam': ['senja'],
  jeep: ['jip'],
  mushola: ['musala'],
}

// "Goa" dan "gua" dianggap sama.
const samakan = (teks: string) => teks.toLowerCase().replace(/\bgoa\b/g, 'gua')

const cocokKata = (d: Destinasi, kata: string) => {
  const teks = [d.nama, d.alamat, d.kapanewon, d.wilayah, d.jenis, d.deskripsi, ...d.kelebihan, ...d.aktivitas, ...d.fasilitas].join(' ')
  return [kata, ...(padanan[kata] ?? [])].some((k) => samakan(teks).includes(samakan(k)))
}

export default function Daftar({ kategori }: { kategori?: Kategori }) {
  const { titik, semua, perKategori, cari: cariTempat } = useBerangkat()
  const data = kategori ? perKategori[kategori] : semua
  const teks = isi[kategori ?? 'semua']
  const penting = (teks.penting ?? []).filter(Boolean)
  const { kunjungan: catatan } = useRencana()

  // Saringan disalin ke URL agar tetap ada saat kembali dari halaman detail.
  const [param, setParam] = useSearchParams()
  const [cari, setCari] = useState(param.get('cari') ?? '')
  const [wilayah, setWilayah] = useState(param.get('wilayah') ?? '')
  const [kapanewon, setKapanewon] = useState(param.get('kapanewon') ?? '')
  const [jenis, setJenis] = useState(param.get('jenis') ?? '')
  const [akses, setAkses] = useState(param.get('akses') ?? '')
  const [kunjungan, setKunjungan] = useState(param.get('kunjungan') ?? '')
  const [buka, setBuka] = useState(param.get('buka') ?? '')
  const [tampilan, setTampilan] = useState(param.get('tampilan') ?? '')

  const tertulis = useRef(param.toString())
  const { pathname } = useLocation()

  // URL diubah dari luar, misalnya menu kategori yang sama ditekan lagi: saringannya ikut.
  useEffect(() => {
    catatDaftar(pathname, param.size ? `?${param}` : '')
    if (param.toString() === tertulis.current) return
    tertulis.current = param.toString()
    setCari(param.get('cari') ?? '')
    setWilayah(param.get('wilayah') ?? '')
    setKapanewon(param.get('kapanewon') ?? '')
    setJenis(param.get('jenis') ?? '')
    setAkses(param.get('akses') ?? '')
    setKunjungan(param.get('kunjungan') ?? '')
    setBuka(param.get('buka') ?? '')
    setTampilan(param.get('tampilan') ?? '')
  }, [param])

  useEffect(() => {
    const terisi = new URLSearchParams(Object.entries({ cari, wilayah, kapanewon, jenis, akses, kunjungan, buka, tampilan }).filter(([, nilai]) => nilai))
    if (terisi.toString() === tertulis.current) return
    const jeda = setTimeout(() => {
      tertulis.current = terisi.toString()
      setParam(terisi, { replace: true })
    }, 150)
    return () => clearTimeout(jeda)
    // setParam berganti identitas setiap URL berubah, jadi sengaja tidak dipantau.
  }, [cari, wilayah, kapanewon, jenis, akses, kunjungan, buka, tampilan])

  const pilihanAkses = useMemo(() => {
    const ada = new Set<string>(data.map(levelAkses))
    return opsiAkses.filter(({ nilai }) => !nilai || ada.has(nilai) || (nilai === 'umum' && data.some((d) => cocokAkses(d, 'umum'))))
  }, [data])

  const cocok = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    return data.filter(
      (d) =>
        (!kata || cocokKata(d, kata)) &&
        (!wilayah || d.wilayah === wilayah) &&
        (!kapanewon || d.kapanewon === kapanewon) &&
        (!jenis || d.jenis === jenis) &&
        cocokAkses(d, akses) &&
        (!kunjungan || !!catatan[kunci(d)]?.sudah === (kunjungan === 'sudah')),
    )
  }, [data, cari, wilayah, kapanewon, jenis, akses, kunjungan, catatan])
  const jamHariIni = useMemo(() => {
    const kini = sekarangWib()
    return new Map(buka ? cocok.map((d) => [d, bukaHariIni(d, kini)]) : [])
  }, [cocok, buka])
  const hasil = useMemo(() => (buka ? cocok.filter((d) => jamHariIni.get(d)) : cocok), [cocok, buka, jamHariIni])
  const besar = useMemo(() => barisBesar(hasil), [hasil])
  const tanpaJam = buka ? cocok.filter((d) => !d.tutup && !jamPasti(d)).length : 0

  const lebar = useRef(!import.meta.env.SSR && matchMedia('(min-width: 64rem)').matches).current
  const diPeta = tampilan === 'peta'
  const gantiTampilan = () => {
    setTampilan(diPeta ? '' : 'peta')
    if (!diPeta) requestAnimationFrame(() => daftar.current?.scrollIntoView())
  }
  const adaSaringan = !!(cari || wilayah || kapanewon || jenis || akses || kunjungan || buka)
  const hapusSaringan = () => {
    setCari('')
    setWilayah('')
    setKapanewon('')
    setJenis('')
    setAkses('')
    setKunjungan('')
    setBuka('')
  }

  const jumlahSudah = data.filter((d) => catatan[kunci(d)]?.sudah).length
  const satuan = kategori ? sebutan[kategori] : 'tempat'
  const foto = sampul[kategori ?? 'semua']
  const asalFoto = cariTempat(...foto.dari)!
  const daftar = useRef<HTMLElement>(null)
  const pantai = kategori === 'pantai'
  const berkota = kategori === 'museum' || kategori === 'kota' || kategori === 'rekreasi' || kategori === 'kuliner' || kategori === 'oleh-oleh'
  const berjenis = kategori && !pantai
  // Kapanewon milik kabupaten lain tidak ditawarkan, dan pilihannya dilepas kalau kabupatennya diganti.
  const pilihanKapanewon = unik(data.filter((d) => !wilayah || d.wilayah === wilayah).map((d) => d.kapanewon)).sort()
  const gantiWilayah = (nilai: string) => {
    setWilayah(nilai)
    if (nilai && !data.some((d) => d.wilayah === nilai && d.kapanewon === kapanewon)) setKapanewon('')
  }

  return (
    <>
      <title>{`${teks.judul} | Wisata Jogja`}</title>
      <Sampul
        foto={foto.foto}
        posisi={foto.posisi}
        className="min-h-136 lg:min-h-[min(84svh,46rem)]"
        tindih="h-24"
        kredit={
          <Link className="underline underline-offset-3" to={tautan(asalFoto)}>
            {asalFoto.foto[0]?.contoh ? `Foto ${labelContoh(asalFoto).toLowerCase()}, kreditnya di halaman ${asalFoto.nama}` : `Foto: ${asalFoto.nama}`}
          </Link>
        }
      >
        <h1 className="max-w-4xl text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] text-white sm:text-7xl lg:text-[5.5rem]">{teks.judul}</h1>
        <p className="mt-4 max-w-2xl text-lg">
          {teks.ket} {titik ? 'Diurutkan dari yang terdekat dari titik berangkatmu, dengan waktu tempuh tanpa macet.' : 'Diurutkan menurut abjad.'}
        </p>
      </Sampul>

      <div className="wadah">
        <search className="kartu-cari -mt-24 block">
          <TabKategori
            aktif={kategori}
            alamat={(id) => {
              const bawa = new URLSearchParams(Object.entries({ cari, kunjungan, buka, tampilan }).filter(([, nilai]) => nilai))
              return `/${id ?? 'jelajah'}${bawa.size ? `?${bawa}` : ''}`
            }}
          />
          <div
            className={`mt-5 grid items-end gap-4 sm:grid-cols-2 ${kategori ? 'lg:grid-cols-[1.5fr_1fr_1.15fr_1.15fr_auto]' : 'lg:grid-cols-[2fr_1fr_auto]'}`}
          >
            <label>
              <span className="label">Nama, kegiatan, atau fasilitas</span>
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder={teks.contoh}
                className="isian"
              />
            </label>
            {kategori && unik(data.map((d) => d.wilayah)).length > 1 && (
              <Pilihan
                label={berkota ? 'Kabupaten/kota' : 'Kabupaten'}
                opsi={opsi(berkota ? 'Semua wilayah' : 'Semua kabupaten', unik(data.map((d) => d.wilayah)))}
                nilai={wilayah}
                onGanti={gantiWilayah}
              />
            )}
            {pantai && (
              <Pilihan label="Kapanewon" opsi={opsi('Semua kapanewon', pilihanKapanewon)} nilai={kapanewon} onGanti={setKapanewon} />
            )}
            {berjenis && (
              <Pilihan
                label={kategori === 'candi' ? 'Corak' : 'Jenis'}
                opsi={opsi(kategori === 'candi' ? 'Semua corak' : 'Semua jenis', unik(data.map((d) => d.jenis)))}
                nilai={jenis}
                onGanti={setJenis}
              />
            )}
            <Pilihan label="Akses" opsi={pilihanAkses} nilai={akses} onGanti={setAkses} />
            <button type="button" className="tombol w-full lg:w-auto" onClick={() => daftar.current?.scrollIntoView()}>
              <Ikon nama="cari" />
              Lihat {hasil.length} hasil
            </button>
          </div>
          {adaSaringan && (
            <button type="button" className="tautan mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold" onClick={hapusSaringan}>
              <Ikon nama="tutup" className="size-4" />
              Hapus saringan
            </button>
          )}
        </search>

        {penting.length > 0 && (
          <details open={lebar} className="group mt-8 rounded-2xl bg-awas-muda px-5 py-3 lg:px-6 lg:py-4">
            <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 text-awas [&::-webkit-details-marker]:hidden">
              <Ikon nama="awas" className="size-6" />
              <h2 className="text-lg text-awas lg:text-xl">{penting.length} hal penting sebelum berangkat</h2>
              <Ikon nama="kanan" className="ml-auto size-5 rotate-90 group-open:-rotate-90" />
            </summary>
            <ul className="daftar mt-3 gap-x-12 pb-1 text-base marker:text-awas lg:grid lg:grid-cols-2">
              {penting.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </details>
        )}
        <section ref={daftar} id="hasil" tabIndex={-1} aria-label="Hasil" className="mt-12 scroll-mt-6 outline-none lg:mt-16">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="font-judul text-3xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl" aria-live="polite">
              {hasil.length} {satuan} ditemukan
            </p>
            {(hasil.length > 0 || buka) && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="tombol-garis aria-pressed:border-aksen aria-pressed:text-aksen"
                  aria-pressed={!!buka}
                  onClick={() => setBuka(buka ? '' : 'hari-ini')}
                >
                  {buka && <Ikon nama="centang" />}
                  Buka hari ini
                </button>
                {!titik && (
                  <button type="button" className="tombol-garis" onClick={bukaTitikBerangkat}>
                    <Ikon nama="rencana" />
                    Cek jarak
                  </button>
                )}
                <button type="button" className="tombol-garis" onClick={gantiTampilan}>
                  <Ikon nama={diPeta ? 'semua' : 'pin'} />
                  {diPeta ? 'Lihat daftar' : 'Lihat di peta'}
                </button>
              </div>
            )}
          </div>
          {buka && (
            <p className="mt-3 max-w-prose text-base text-redup">
              Yang sudah tutup untuk hari ini tidak ditampilkan. Jamnya dari data 27–28 Desember 2026, jadi pastikan lagi sebelum berangkat.
              {tanpaJam > 0 && ` ${tanpaJam} ${satuan} lain tidak ikut karena jam bukanya belum pasti.`}
            </p>
          )}
          {(jumlahSudah > 0 || kunjungan) && (
            <div role="group" aria-label="Kunjungan" className="mt-3 -ml-2.5 flex flex-wrap gap-1 sm:ml-0">
              {[
                ['', 'Semua'],
                ['belum', 'Belum dikunjungi'],
                ['sudah', `Sudah (${jumlahSudah})`],
              ].map(([nilai, label]) => (
                <button key={nilai} type="button" className="pil" aria-pressed={kunjungan === nilai} onClick={() => setKunjungan(nilai)}>
                  {label}
                </button>
              ))}
            </div>
          )}
          {hasil.length > 0 && diPeta ? (
            <div className="mt-5">
              <PetaHasil kategori={kategori} tampil={hasil} />
            </div>
          ) : hasil.length > 0 ? (
            <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-6 lg:gap-y-14">
              {hasil.map((d, i) => (
                <li key={d.kategori + d.slug} className={besar[i] ? 'lg:col-span-3' : 'lg:col-span-2'}>
                  <Kartu
                    data={d}
                    pendek
                    besar={besar[i]}
                    rasio={besar[i] ? 'aspect-4/3 lg:aspect-3/2' : undefined}
                    tampilKategori={!kategori}
                    jam={jamHariIni.get(d)}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <div className="kotak mt-3 p-6">
              <p>
                {kunjungan === 'sudah' && !jumlahSudah
                  ? `Belum ada ${satuan} yang kamu tandai. Tombolnya ada di halaman tiap tempat.`
                  : `Tidak ada ${satuan} yang cocok. Coba kata lain atau hapus saringannya.`}
              </p>
              <button
                type="button"
                onClick={hapusSaringan}
                className="tombol mt-4"
              >
                Hapus saringan
              </button>
            </div>
          )}
          {teks.catatan && <p className="mt-10 max-w-prose text-base text-redup">{teks.catatan}</p>}
        </section>
      </div>
    </>
  )
}
