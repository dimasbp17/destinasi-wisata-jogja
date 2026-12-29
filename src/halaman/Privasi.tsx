import type { ReactNode } from 'react'
import HapusData from '../komponen/HapusData'

const Luar = ({ ke, children }: { ke: string; children: ReactNode }) => (
  <a className="tautan" href={ke} target="_blank" rel="noreferrer">
    {children}
  </a>
)

const penerima: [nama: string, isi: string, url: string][] = [
  ['OSRM', 'Titik berangkatmu (dibulatkan sekitar 11 meter) dan koordinat tempat tujuan, untuk menghitung jarak dan rute.', 'https://project-osrm.org'],
  ['OpenStreetMap', 'Bagian peta yang sedang kamu lihat.', 'https://osmfoundation.org/wiki/Privacy_Policy'],
  ['Open-Meteo', 'Koordinat tempat wisata untuk prakiraan cuaca. Titik berangkatmu tidak dikirim.', 'https://open-meteo.com/en/terms'],
  ['Google Maps', 'Tujuan dan titik berangkatmu (kalau diisi), hanya saat kamu membuka tautannya.', 'https://policies.google.com/privacy?hl=id'],
  ['Google Firebase', 'Data akun, rencana, dan catatan, hanya kalau kamu masuk dengan Google.', 'https://firebase.google.com/support/privacy'],
]

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl">{judul}</h2>
      {children}
    </section>
  )
}

export default function Privasi() {
  return (
    <div className="wadah py-10">
      <title>Privasi | Wisata Jogja</title>
      <div className="max-w-prose">
        <h1 className="text-3xl sm:text-4xl">Privasi dan datamu</h1>
        <p className="mt-3">
          Web ini bisa dipakai tanpa akun, tanpa iklan, dan tanpa pelacak pengunjung. Datamu tidak dijual dan tidak dipakai untuk hal lain selain yang tertulis di sini.
        </p>
        <p className="mt-2 text-base text-redup">Berlaku sejak 29 Desember 2026.</p>

        <Bagian judul="Yang disimpan di browsermu">
          <ul className="daftar mt-3">
            <li>Titik berangkat, jarak ke tiap tempat, dan jarak di rencana terakhirmu.</li>
            <li>Rencana perjalanan: tempat, tanggal, jam, lama singgah, dan pilihan biaya.</li>
            <li>Tanda sudah dikunjungi dan catatan pribadi.</li>
            <li>Salinan halaman web dan paling banyak 300 foto yang pernah tampil, supaya bisa dibuka tanpa internet.</li>
          </ul>
          <p className="mt-3">Data ini tetap ada sampai kamu menghapusnya. Salinan halaman dan foto bisa dihapus lewat pengaturan browser, di bagian data situs. Selama belum masuk, rencana dan catatanmu tidak dikirim ke akun mana pun.</p>
        </Bagian>

        <Bagian judul="Kalau masuk dengan Google">
          <p className="mt-3">Masuk itu pilihan, gunanya supaya rencana dan catatanmu muncul di perangkat lain. Yang disimpan di Firebase milik Google:</p>
          <ul className="daftar mt-3">
            <li>Nama, alamat email, dan foto profil dari akun Google-mu.</li>
            <li>Rencana perjalanan, tanda sudah dikunjungi, dan catatan pribadi.</li>
            <li>Alamat IP dan jenis browser saat masuk, yang dicatat Google untuk keamanan.</li>
          </ul>
          <p className="mt-3">
            Titik berangkat tidak ikut disimpan di akun. Pengguna lain tidak bisa membuka datamu, tetapi pengelola web bisa melihatnya lewat Firebase, jadi jangan menulis hal rahasia di catatan. Server Google bisa berada di luar Indonesia.
          </p>
          <p className="mt-3">Kalau kamu masih di bawah umur, minta izin orang tua atau wali sebelum masuk.</p>
        </Bagian>

        <Bagian judul="Layanan lain yang dihubungi">
          <p className="mt-3">Browsermu menghubungi layanan ini langsung, jadi alamat IP-mu terlihat oleh mereka. Penyedia hosting web ini juga bisa mencatatnya.</p>
          <dl className="mt-4 divide-y divide-garis border-y border-garis">
            {penerima.map(([nama, isi, url]) => (
              <div key={nama} className="py-3">
                <dt className="font-semibold">
                  <Luar ke={url}>{nama}</Luar>
                </dt>
                <dd className="mt-0.5">{isi}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3">Tautan rencana yang kamu bagikan berisi daftar tempatnya, tanpa titik berangkat dan catatan.</p>
        </Bagian>

        <Bagian judul="Menghapus data">
          <p className="mt-3">
            Data di akun disimpan sampai kamu menghapusnya. Setelah akun dihapus, Google menghapus data masukmu dari sistem dan cadangannya{' '}
            <Luar ke="https://firebase.google.com/support/privacy">paling lama 180 hari</Luar>.
          </p>
          <HapusData />
        </Bagian>

        <Bagian judul="Hakmu dan cara menghubungi">
          <p className="mt-3">
            Kamu berhak melihat, memperbaiki, dan menghapus datamu, serta berhenti memakai akun kapan saja. Semuanya bisa dilakukan sendiri lewat halaman Rencana dan tombol di atas. Untuk pertanyaan, salah data, atau keberatan soal foto, tulis di{' '}
            <Luar ke="https://github.com/dimasbp17/destinasi-wisata-jogja/issues">GitHub</Luar>. Tulisan di sana terlihat umum, jadi jangan sertakan data pribadi.
          </p>
        </Bagian>
      </div>
    </div>
  )
}
