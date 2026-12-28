import { Link } from 'react-router-dom'
import { useBerangkat } from '../komponen/Berangkat'
import DaftarSumber from '../komponen/DaftarSumber'
import Keterangan from '../komponen/Keterangan'
import { formatKm, urlFoto } from '../data'
import {
  biaya,
  hindari,
  kurangPas,
  pilihan,
  rencana,
  sumberKeluarga,
  tipsBayi,
  tipsKaki,
  type Pilihan,
} from '../data/keluarga'

export default function Keluarga() {
  const { titik, cari } = useBerangkat()
  return (
    <div className="wadah py-10">
      <title>Untuk keluarga | Destinasi Wisata Jogja</title>
      <h1 className="text-3xl sm:text-4xl">Pantai untuk bayi 1 tahun dan yang susah jalan jauh</h1>
      <p className="mt-3 max-w-prose">Untuk 5 orang dewasa dan 1 anak, naik mobil dari Rewulu Kulon.</p>
      {titik && (
        <p className="mt-3 max-w-prose rounded-2xl bg-awas-muda p-5">
          Jarak dan waktu di tabel dan kartu sudah mengikuti titik berangkatmu. Saran, alasan, dan contoh rencana di
          halaman ini tetap ditulis dari Rewulu Kulon.
        </p>
      )}
      <div className="mt-5 max-w-prose rounded-2xl bg-laut-muda p-5">
        <p className="text-lg font-bold text-laut">Saran: pilih Pantai Drini, sisi timur, dan datang pagi.</p>
        <p className="mt-1">
          Parkirannya dekat pasir, airnya paling tenang menurut beberapa sumber, dan ada gazebo untuk duduk. Kalau
          penuh, lanjut ke Ngandong atau Sadranan yang bersebelahan.
        </p>
      </div>

      <section className="mt-10">
        <h2 className="text-2xl">Perbandingan cepat</h2>
        <div className="kotak mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabel perbandingan pantai">
          <table className="w-full min-w-170 text-left text-base">
            <thead className="bg-laut-muda text-laut">
              <tr>
                {['Pantai', 'Jarak', 'Jalan kaki dari parkiran', 'Ombak', 'Tempat teduh'].map((j) => (
                  <th key={j} scope="col" className="px-4 py-3">
                    {j}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {pilihan.map((p) => {
                const pantai = cari('pantai', p.slug)!
                return (
                  <tr key={p.slug} className="align-top">
                    <th scope="row" className="px-4 py-3 whitespace-nowrap">
                      {pantai.pendek}
                    </th>
                    <td className="px-4 py-3 whitespace-nowrap">{formatKm(pantai.km)}</td>
                    <td className="px-4 py-3">{p.jalanKaki}</td>
                    <td className="px-4 py-3">{p.ombak}</td>
                    <td className="px-4 py-3">{p.teduh}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-prose text-base text-redup">
          Tidak ada sumber yang menyebut jarak parkiran dalam meter atau ruang bayi di pantai-pantai ini.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Lima pantai yang paling cocok</h2>
        <ol className="mt-4 space-y-4">
          {pilihan.map((p, i) => (
            <Kartu key={p.slug} data={p} nomor={i + 1} />
          ))}
        </ol>
      </section>

      <section className="mt-10 rounded-2xl bg-awas-muda p-5">
        <h2 className="text-xl text-awas">Periksa ke dokter dulu sebelum berangkat</h2>
        <p className="mt-2 max-w-prose">
          Lakukan ini kalau bengkaknya baru muncul, hanya di satu kaki, atau terasa nyeri, hangat, dan kemerahan,
          karena duduk lama di mobil bisa memperburuk penyebab tertentu. Kalau disertai sesak napas atau nyeri dada,
          segera ke IGD.
        </p>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-2xl">Untuk anak 1 tahun</h2>
          <ul className="daftar mt-3">
            {tipsBayi.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">Untuk yang kakinya bengkak</h2>
          <ul className="daftar mt-3">
            {tipsKaki.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-2xl">Contoh rencana setengah hari ke Drini</h2>
        <Keterangan isi={rencana} />
        <p className="mt-3 max-w-prose text-base text-redup">
          {titik && 'Jam dan rutenya ditulis dari Rewulu Kulon. '}Jamnya perkiraan. Saat libur bisa jauh lebih lama; puncak keramaian berikutnya diperkirakan 31 Desember–3
          Januari. Rombongan ini berjumlah 6 orang, jadi perlu mobil 7 penumpang.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Perkiraan biaya</h2>
        <Keterangan isi={biaya} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Sebaiknya dihindari kali ini</h2>
        <dl className="kotak mt-4 divide-y divide-garis px-5">
          {hindari.map(([alasan, slugs]) => (
            <div key={alasan} className="py-3 sm:grid sm:grid-cols-[17rem_1fr] sm:gap-4">
              <dt className="font-bold text-laut">{alasan}</dt>
              <dd className="flex flex-wrap gap-x-4">
                {slugs.map((s) => (
                  <Link key={s} className="tautan py-1" to={`/pantai/${s}`}>
                    {cari('pantai', s)!.pendek}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl">Masih mungkin, tetapi kurang pas</h2>
        <dl className="kotak mt-4 divide-y divide-garis px-5">
          {kurangPas.map(([s, alasan]) => (
            <div key={s} className="py-3 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
              <dt>
                <Link className="tautan font-bold" to={`/pantai/${s}`}>
                  {cari('pantai', s)!.pendek}
                </Link>
              </dt>
              <dd>{alasan}</dd>
            </div>
          ))}
        </dl>
      </section>

      <DaftarSumber sumber={sumberKeluarga} />
      <p className="mt-3 max-w-prose text-base text-redup">
        Tips untuk bayi, kaki bengkak, dan rencana jam adalah saran umum, bukan pengganti nasihat dokter.
      </p>
    </div>
  )
}

function Kartu({ data, nomor }: { data: Pilihan; nomor: number }) {
  const p = useBerangkat().cari('pantai', data.slug)!
  return (
    <li className="kotak grid gap-5 p-4 md:grid-cols-[17rem_1fr] md:p-5">
      <img
        src={urlFoto(p.foto[0].file, true)}
        alt={p.nama}
        width={480}
        height={360}
        loading="lazy"
        className="h-52 w-full rounded-xl object-cover"
      />
      <div>
        <h3 className="text-xl">
          {nomor}. {p.nama}
        </h3>
        <p className="text-redup">
          {data.ringkas}. {formatKm(p.km)}, ± {p.menit} menit tanpa macet.
        </p>
        <h4 className="mt-3 font-bold">Kenapa cocok</h4>
        <ul className="daftar mt-1">
          {data.cocok.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <h4 className="mt-3 font-bold text-awas">Perhatikan</h4>
        <ul className="daftar mt-1 marker:text-awas">
          {data.perhatikan.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="tombol-garis" to={`/pantai/${p.slug}`}>
            Detail {p.pendek}
          </Link>
          <a className="tombol" href={p.maps} target="_blank" rel="noreferrer">
            Rute di Google Maps
          </a>
        </div>
      </div>
    </li>
  )
}
