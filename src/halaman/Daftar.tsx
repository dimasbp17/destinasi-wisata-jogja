import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useBerangkat } from '../komponen/Berangkat'
import Kartu from '../komponen/Kartu'
import Peta from '../komponen/Peta'
import Pilihan from '../komponen/Pilihan'
import { labelMobil } from '../komponen/StatusMobil'
import { sebutan, type Destinasi, type Kategori, type LevelMobil } from '../data'

const tab = [
  { ke: '/jelajah', id: undefined, label: 'Semua' },
  { ke: '/pantai', id: 'pantai', label: 'Pantai' },
  { ke: '/candi', id: 'candi', label: 'Candi' },
  { ke: '/alam', id: 'alam', label: 'Alam' },
  { ke: '/museum', id: 'museum', label: 'Museum' },
] as const

// {asal} di `ket` diganti dengan nama titik berangkat.
const isi: Record<Kategori | 'semua', { judul: string; ket: string; contoh: string; penting?: ReactNode[]; catatan?: string }> = {
  semua: {
    judul: 'Semua destinasi',
    contoh: 'Contoh: Drini, senja, camping',
    ket: 'Pantai, candi, wisata alam, dan museum, diurutkan dari yang terdekat dari {asal}. Waktu tempuh dihitung untuk mobil tanpa macet.',
  },
  pantai: {
    judul: 'Pantai Gunungkidul',
    contoh: 'Contoh: Drini, snorkeling, gazebo',
    ket: 'Diurutkan dari yang terdekat lewat jalan darat dari {asal}. Waktu tempuh dihitung untuk mobil tanpa macet.',
    penting: [
      'Bawa QRIS atau e-money. Tujuh pos retribusi sudah nontunai, sebagian masih uji coba.',
      'Kelok 23 (dulu Kelok 18) ditutup selama Nataru.',
      'Hampir semua pantai punya arus balik. Ikuti arahan petugas.',
      <Link className="tautan font-bold" to="/panduan">
        Baca panduan lengkap
      </Link>,
    ],
    catatan:
      'Retribusi per orang menurut daftar yang berlaku sejak Januari 2024. Tanda * berarti diambil dari situs wisata karena tidak ada di daftar itu.',
  },
  candi: {
    judul: 'Candi di sekitar Jogja',
    contoh: 'Contoh: Plaosan, relief, senja',
    ket: 'Candi di Sleman, Klaten, dan Magelang, diurutkan dari yang terdekat dari {asal}. Waktu tempuh dihitung untuk mobil tanpa macet.',
    penting: [
      'Candi Mendut tutup sampai Agustus 2027 karena pemugaran.',
      'Borobudur buka sampai 21.00 pada 25 Desember–3 Januari. Tiket naik ke struktur candi berkuota, jadi pesan dulu.',
      'Merapi berstatus Siaga per 24 Desember 2026. Cek info BPPTKG sebelum ke Candi Asu, Pendem, dan Lumbung Sengi.',
    ],
    catatan:
      'Harga untuk satu orang dewasa domestik. Tanda ± berarti dibulatkan dari tarif resmi. Tiket Prambanan sudah termasuk Candi Sewu, Lumbung, dan Bubrah.',
  },
  alam: {
    judul: 'Wisata alam di sekitar Jogja',
    contoh: 'Contoh: air terjun, sunrise, jip',
    ket: 'Gunung, gua, air terjun, dan hutan di DIY dan Magelang, diurutkan dari yang terdekat dari {asal}. Waktu tempuh dihitung untuk mobil tanpa macet.',
    penting: [
      'Longsor di Samigaluh pada 18 Desember 2026 menewaskan 2 wisatawan. Jalurnya sudah dibuka lagi, tetapi tunda ke Kebun Teh Nglinggo dan Puncak Suroloyo kalau hujan deras.',
      'Merapi berstatus Siaga per 26 Desember 2026. Bunker Kaliadem dan Bukit Klangon hanya sekitar 4–5 km dari puncak, jadi cek info BPPTKG dulu.',
      'Ke Mangunan, hindari Jalan Cinomati yang curam.',
      'Susur gua dan main di sungai bisa dihentikan mendadak saat hujan. Hubungi pengelola pada pagi hari.',
    ],
    catatan:
      'Harga untuk satu orang dewasa domestik dan belum termasuk wahana, kecuali tertulis lain. Tidak adanya kabar penutupan bukan jaminan tempatnya buka.',
  },
  museum: {
    judul: 'Museum di sekitar Jogja',
    contoh: 'Contoh: wayang, pesawat, batik',
    ket: 'Museum di Kota Yogyakarta, Sleman, Bantul, dan Klaten, diurutkan dari yang terdekat dari {asal}. Waktu tempuh dihitung untuk mobil tanpa macet.',
    penting: [
      'Banyak museum tutup hari Senin, dan sebagian juga tutup hari Minggu atau tanggal merah. Cek jam buka di halaman tiap museum, terutama untuk 1 Januari 2027.',
      'Museum Affandi dikabarkan tutup sementara sampai 4 Januari 2027 (Popmama, 6 Desember 2026). Pengumuman resminya tidak ditemukan.',
      'Merapi berstatus Siaga per 28 Desember 2026. Cek info BPPTKG sebelum ke Ullen Sentalu, Museum Gunungapi Merapi, dan Sisa Hartaku.',
      'Kawasan Malioboro dan Keraton macet selama libur Nataru, dan jalannya bisa ditutup sewaktu-waktu pada malam Tahun Baru.',
    ],
    catatan:
      'Harga untuk satu orang dewasa domestik. Tanda ± berarti perkiraan. Tidak adanya kabar penutupan bukan jaminan museumnya buka.',
  },
}

const unik = (nilai: (string | null | undefined)[]) => [...new Set(nilai.filter((n): n is string => !!n))]
const opsi = (semua: string, nilai: string[]) => [
  { nilai: '', label: semua },
  ...nilai.map((n) => ({ nilai: n, label: n })),
]

const cocokKata = (d: Destinasi, kata: string) =>
  [d.nama, d.alamat, d.jenis, d.deskripsi, ...d.kelebihan, ...d.aktivitas, ...d.fasilitas]
    .join(' ')
    .toLowerCase()
    .includes(kata)

export default function Daftar({ kategori }: { kategori?: Kategori }) {
  const { asal, semua, perKategori } = useBerangkat()
  const data = kategori ? perKategori[kategori] : semua
  const teks = isi[kategori ?? 'semua']

  // Saringan disalin ke URL agar tetap ada saat kembali dari halaman detail.
  const [param, setParam] = useSearchParams()
  const [cari, setCari] = useState(param.get('cari') ?? '')
  const [wilayah, setWilayah] = useState(param.get('wilayah') ?? '')
  const [jenis, setJenis] = useState(param.get('jenis') ?? '')
  const [mobil, setMobil] = useState(param.get('mobil') ?? '')

  useEffect(() => {
    const terisi = Object.entries({ cari, wilayah, jenis, mobil }).filter(([, nilai]) => nilai)
    const jeda = setTimeout(() => setParam(terisi, { replace: true }), 150)
    return () => clearTimeout(jeda)
    // setParam berganti identitas setiap URL berubah, jadi sengaja tidak dipantau.
  }, [cari, wilayah, jenis, mobil])

  const pilihanMobil = useMemo(() => {
    const ada = new Set(data.map((d) => d.mobil.level))
    const urut: LevelMobil[] = ['bisa', 'hati', 'tidak', 'belum']
    return [
      { nilai: '', label: 'Semua akses' },
      ...urut.filter((l) => ada.has(l)).map((l) => ({ nilai: l as string, label: labelMobil[l] })),
    ]
  }, [data])

  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    return data.filter(
      (d) =>
        (!kata || cocokKata(d, kata)) &&
        (!wilayah || d.wilayah === wilayah) &&
        (!jenis || d.jenis === jenis) &&
        (!mobil || d.mobil.level === mobil),
    )
  }, [data, cari, wilayah, jenis, mobil])

  const satuan = kategori ? sebutan[kategori] : 'destinasi'
  const berjenis = kategori && kategori !== 'pantai'

  return (
    <div className="wadah py-10">
      <title>{`${teks.judul} | Destinasi Wisata Jogja`}</title>
      <div className="grid items-center gap-8 lg:grid-cols-[1fr_24rem]">
        <div>
          <h1 className="text-4xl sm:text-5xl">{teks.judul}</h1>
          <p className="mt-3 max-w-prose text-lg">{teks.ket.replace('{asal}', asal)}</p>
          {teks.penting && (
            <div className="mt-6 max-w-prose rounded-3xl bg-awas-muda p-5 sm:p-6">
              <h2 className="text-lg text-awas">Penting sebelum berangkat</h2>
              <ul className="daftar mt-2 marker:text-awas">
                {teks.penting.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div>
          <Peta kategori={kategori} tampil={hasil} />
        </div>
      </div>

      <nav aria-label="Kategori" className="mt-10 inline-flex gap-1 rounded-2xl bg-laut-muda p-1.5">
        {tab.map((t) => (
          <Link
            key={t.ke}
            to={cari ? `${t.ke}?cari=${encodeURIComponent(cari)}` : t.ke}
            aria-current={t.id === kategori ? 'page' : undefined}
            className={`rounded-xl px-2 py-2 text-base font-bold sm:px-4 sm:text-[length:inherit] ${t.id === kategori ? 'bg-laut text-white' : 'text-laut hover:bg-white'}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <search
        className={`mt-4 grid items-end gap-3 sm:grid-cols-2 ${berjenis ? 'lg:grid-cols-[1.6fr_1fr_1.2fr_1.2fr]' : kategori ? 'lg:grid-cols-[2fr_1fr_1fr]' : 'lg:grid-cols-[2fr_1fr]'}`}
      >
        <label className={kategori === 'pantai' ? 'sm:col-span-2 lg:col-span-1' : ''}>
          <span className="mb-1 block text-base font-bold">Cari nama, kegiatan, atau fasilitas</span>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder={teks.contoh}
            className="isian"
          />
        </label>
        {kategori && (
          <Pilihan
            label={kategori === 'pantai' ? 'Kapanewon' : kategori === 'museum' ? 'Kabupaten/kota' : 'Kabupaten'}
            opsi={opsi(kategori === 'pantai' ? 'Semua kapanewon' : kategori === 'museum' ? 'Semua wilayah' : 'Semua kabupaten', unik(data.map((d) => d.wilayah)))}
            nilai={wilayah}
            onGanti={setWilayah}
          />
        )}
        {berjenis && (
          <Pilihan
            label={kategori === 'candi' ? 'Corak' : 'Jenis'}
            opsi={opsi(kategori === 'candi' ? 'Semua corak' : 'Semua jenis', unik(data.map((d) => d.jenis)))}
            nilai={jenis}
            onGanti={setJenis}
          />
        )}
        <Pilihan label="Akses mobil" opsi={pilihanMobil} nilai={mobil} onGanti={setMobil} />
      </search>

      <p className="mt-6 text-base text-redup" aria-live="polite">
        {hasil.length} {satuan} ditemukan
      </p>
      {hasil.length > 0 ? (
        <ol className="mt-4 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {hasil.map((d) => (
            <li key={d.kategori + d.slug}>
              <Kartu data={d} tampilKategori={!kategori} />
            </li>
          ))}
        </ol>
      ) : (
        <div className="kotak mt-3 p-6">
          <p>Tidak ada {satuan} yang cocok. Coba kata lain atau hapus saringannya.</p>
          <button
            type="button"
            onClick={() => {
              setCari('')
              setWilayah('')
              setJenis('')
              setMobil('')
            }}
            className="tombol mt-4 cursor-pointer"
          >
            Hapus saringan
          </button>
        </div>
      )}
      {teks.catatan && <p className="mt-8 max-w-prose text-base text-redup">{teks.catatan}</p>}
    </div>
  )
}
