import type { ReactNode } from 'react'
import type { Destinasi } from '../data'
import type { Kendaraan } from '../data/akses'
import { bawaanKendaraan, bbm, jumlahKendaraan, hitungBiaya, rentang, rupiah, sumberBbm, type Tiket } from '../data/biaya'
import Pilihan from './Pilihan'
import { useRencana } from './Rencana'

type Props = { tiket: Tiket[]; tempat: (kunci: string) => Destinasi; /** Kosong selama jaraknya belum dihitung. */ km?: number }

const opsi = (nilai: number[], kini: number, label: (n: number) => string) =>
  [...new Set([...nilai, kini])].sort((a, b) => a - b).map((n) => ({ nilai: String(n), label: label(n) }))

/** Rincian biaya rencana: tiket, parkir, dan bensin. */
export default function PerkiraanBiaya({ tiket, tempat, km }: Props) {
  const { biaya, aturBiaya } = useRencana()
  const hasil = hitungBiaya(tiket, km ?? 0, biaya)
  const belum = tiket.filter((t) => !t.harga)
  const mobil = biaya.kendaraan === 'mobil'
  const unit = jumlahKendaraan(biaya)
  const kali = unit > 1 ? ` × ${unit} motor` : ''
  const jenis = bbm.find((b) => b.id === biaya.bbm)!

  return (
    <section aria-labelledby="biaya" className="mt-12">
      <h2 id="biaya" className="text-3xl font-extrabold tracking-[-0.03em]">
        Perkiraan biaya
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Pilihan
          label="Kendaraan"
          opsi={[
            { nilai: 'mobil', label: 'Mobil' },
            { nilai: 'motor', label: 'Motor' },
          ]}
          nilai={biaya.kendaraan}
          // Motor tidak memakai solar, dan konsumsi serta parkirnya berbeda.
          onGanti={(k) => k !== biaya.kendaraan && aturBiaya({ kendaraan: k as Kendaraan, ...bawaanKendaraan[k as Kendaraan], ...(biaya.bbm === 'biosolar' && { bbm: 'pertalite' }) })}
        />
        <Pilihan
          label="Jumlah orang"
          opsi={opsi([1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15], biaya.orang, (n) => `${n} orang`)}
          nilai={String(biaya.orang)}
          onGanti={(n) => aturBiaya({ orang: Number(n) })}
        />
        <Pilihan label="BBM" opsi={bbm.filter((b) => mobil || b.id !== 'biosolar').map((b) => ({ nilai: b.id, label: b.nama }))} nilai={biaya.bbm} onGanti={(id) => aturBiaya({ bbm: id })} />
        <Pilihan
          label="Konsumsi"
          opsi={opsi(mobil ? [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 25] : [30, 35, 40, 45, 50, 55, 60], biaya.irit, (n) => `${n} km/liter`)}
          nilai={String(biaya.irit)}
          onGanti={(n) => aturBiaya({ irit: Number(n) })}
        />
        <Pilihan
          label="Parkir per tempat"
          opsi={opsi(mobil ? [0, 5000, 10000, 15000, 20000, 30000] : [0, 2000, 3000, 5000, 10000], biaya.parkir, rupiah)}
          nilai={String(biaya.parkir)}
          onGanti={(n) => aturBiaya({ parkir: Number(n) })}
        />
      </div>

      <dl className="kotak mt-4 divide-y divide-garis px-5 sm:px-6">
        {tiket.map((t) => {
          const d = tempat(t.kunci)
          const h = t.harga
          return (
            <Baris
              key={t.kunci}
              label={`${d.kategori === 'kuliner' ? 'Makan di' : d.kategori === 'oleh-oleh' ? 'Belanja di' : 'Tiket'} ${d.nama}`}
              ket={t.ikut ? `Satu tiket dengan ${tempat(t.ikut).nama}` : h ? `${d.retribusi} × ${biaya.orang}` : `Tertulis "${d.retribusi}", tidak ikut dihitung`}
            >
              {t.ikut ? 'Sudah termasuk' : !h ? '?' : h.maks === 0 ? 'Gratis' : `${h.mulai ? 'Mulai ' : ''}${rentang([h.min * biaya.orang, h.maks * biaya.orang])}`}
            </Baris>
          )
        })}
        <Baris label="Parkir" ket={`${rupiah(biaya.parkir)} × ${tiket.length} tempat${kali}`}>
          {rupiah(hasil.parkir)}
        </Baris>
        <Baris label="BBM" ket={km === undefined ? 'Menunggu jaraknya dihitung' : `± ${Math.round(km)} km${kali}, ${jenis.nama} ${rupiah(jenis.harga)} per liter`}>
          {km === undefined ? '…' : `± ${rupiah(hasil.bensin)}`}
        </Baris>
        <Baris label="Total" tebal ket={belum.length ? `Belum termasuk ${belum.map((t) => tempat(t.kunci).pendek).join(', ')}` : undefined}>
          {km === undefined ? '…' : `± ${rentang(hasil.total)}`}
        </Baris>
      </dl>
      <p className="mt-3 max-w-prose text-base text-redup">
        Tiket memakai harga dewasa domestik yang tertulis di web ini, jadi harga anak dan harga libur bisa berbeda. Makan hanya dihitung untuk tempat makan yang ada di rencana, dan belanja oleh-oleh tidak dihitung. Wahana dan sewa alat belum termasuk.
        Konsumsi bensin dan parkir masih anggapan awal, jadi sesuaikan dengan kendaraanmu. Satu motor dihitung untuk dua orang. Harga bensin menurut{' '}
        <a className="tautan" href={sumberBbm.url} target="_blank" rel="noreferrer">
          {sumberBbm.judul}
        </a>
        .
      </p>
    </section>
  )
}

function Baris({ label, ket, tebal, children }: { label: string; ket?: string; tebal?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="min-w-0">
        <span className={tebal ? 'font-judul text-xl font-bold' : 'font-semibold'}>{label}</span>
        {ket && <span className="block text-base text-redup">{ket}</span>}
      </dt>
      <dd className={`shrink-0 text-right tabular-nums ${tebal ? 'max-w-[60%] font-judul text-xl font-bold' : 'max-w-[45%]'}`}>{children}</dd>
    </div>
  )
}
