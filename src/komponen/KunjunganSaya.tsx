import { Link } from 'react-router-dom'
import type { Destinasi } from '../data'
import { kunjunganKosong, maksCatatan } from '../data/kunjungan'
import { kunci } from '../data/osrm'
import Ikon from './Ikon'
import { useRencana } from './Rencana'

/** Tanggal hari ini menurut jam perangkat, dalam bentuk "2026-12-28". */
const hariIni = () => new Date().toLocaleDateString('sv-SE')

/** Tanda sudah dikunjungi dan catatan pribadi di halaman detail. */
export default function KunjunganSaya({ data: d }: { data: Destinasi }) {
  const { kunjungan, aturKunjungan, akun } = useRencana()
  const k = kunci(d)
  const { sudah, tanggal, catatan } = kunjungan[k] ?? kunjunganKosong

  return (
    <section aria-labelledby="kunjungan" className="kotak mt-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="kunjungan" className="text-xl">
          Kunjunganmu
        </h2>
        <button
          type="button"
          aria-pressed={sudah}
          className={`tombol-garis ${sudah ? 'border-aman text-aman' : ''}`}
          onClick={() => aturKunjungan(k, sudah ? { sudah: false, tanggal: '' } : { sudah: true, tanggal: hariIni() })}
        >
          <Ikon nama={sudah ? 'centang' : 'tambah'} />
          {sudah ? 'Sudah dikunjungi' : 'Tandai sudah dikunjungi'}
        </button>
      </div>
      {sudah && (
        <label className="mt-4 block w-52">
          <span className="label">Tanggal kunjungan</span>
          <input type="date" className="isian" value={tanggal} max={hariIni()} onChange={(e) => aturKunjungan(k, { tanggal: e.target.value })} />
        </label>
      )}
      <label className="mt-4 block">
        <span className="label">Catatan pribadi</span>
        <textarea
          rows={3}
          maxLength={maksCatatan}
          value={catatan}
          placeholder="Misalnya: parkirnya sempit, datang sebelum jam 8"
          onChange={(e) => aturKunjungan(k, { catatan: e.target.value })}
          className="field-sizing-content min-h-24 w-full rounded-2xl border border-garis bg-white px-5 py-3 text-base placeholder:text-redup hover:border-redup"
        />
      </label>
      <p className="mt-2 text-base text-redup">
        {akun ? (
          'Tersimpan otomatis di browser ini dan di akunmu. Pengguna lain tidak bisa melihatnya.'
        ) : (
          <>
            Tersimpan otomatis di browser ini saja.{' '}
            <Link to="/rencana" className="tautan">
              Masuk di halaman Rencana
            </Link>{' '}
            supaya muncul di perangkat lain.
          </>
        )}
      </p>
    </section>
  )
}
