import type { ReactNode } from 'react'
import type { Destinasi } from '../data'
import { aksesMotor, angkutanUmum } from '../data/akses'
import Ikon, { type NamaIkon } from './Ikon'
import TeksRapi from './TeksRapi'

/** Kartu mobil, motor, dan angkutan umum untuk satu tempat. */
export default function CaraKeSana({ data: d }: { data: Destinasi }) {
  const { rincian, sumber } = angkutanUmum(d)
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <Kendaraan ikon="mobil" judul="Mobil">
        <p className="font-semibold">{d.mobil.status}</p>
        {d.mobil.saran && <TeksRapi teks={d.mobil.saran} />}
      </Kendaraan>
      <Kendaraan ikon="motor" judul="Motor">
        <TeksRapi teks={aksesMotor(d)} />
      </Kendaraan>
      <Kendaraan ikon="bus" judul="Angkutan umum" lebar>
        {rincian.length === 0 && (
          <p className="text-redup">
            Tidak ditemukan halte atau stasiun di dekat sini. Kalau naik ojek atau taksi daring, pastikan dulu ada kendaraan untuk pulang.
          </p>
        )}
        <ul className="divide-y divide-garis">
          {rincian.map((r) => (
            <li key={r.nama} className="py-3 first:pt-0 last:pb-0">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-semibold">{r.nama}</span>
                {r.tarif && <span className="text-base font-bold">{r.tarif}</span>}
              </p>
              <p>{r.naik}</p>
              {r.jalur && (
                <ul aria-label="Jalur yang berhenti di sekitar sini" className="mt-2 flex flex-wrap gap-1.5">
                  {r.jalur.map((j) => (
                    <li key={j} className="min-w-9 rounded-full bg-kabut px-2.5 py-0.5 text-center text-base font-bold tabular-nums">
                      {j}
                    </li>
                  ))}
                </ul>
              )}
              {r.jam?.map(([label, jam]) => (
                <p key={label} className="mt-1 text-base">
                  <span className="text-redup">{label}</span> <span className="font-semibold tabular-nums">{jam}</span>
                </p>
              ))}
            </li>
          ))}
        </ul>
        {sumber.length > 0 && (
          <p className="mt-3 border-t border-garis pt-3 text-sm text-redup">
            {rincian.some((r) => !r.nama.startsWith('Bus')) && 'Jarak halte dan stasiun diukur lurus di peta OpenStreetMap, jadi jalan kakinya bisa lebih jauh. '}Jadwal bisa berubah saat libur. Sumber:{' '}
            {sumber.map((s, i) => (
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
      </Kendaraan>
    </div>
  )
}

function Kendaraan({ ikon, judul, lebar, children }: { ikon: NamaIkon; judul: string; lebar?: boolean; children: ReactNode }) {
  return (
    <section className={`kotak p-5 ${lebar ? 'sm:col-span-2' : ''}`}>
      <h3 className="mb-2 flex items-center gap-2 text-lg">
        <Ikon nama={ikon} className="size-6 text-aksen" />
        {judul}
      </h3>
      {children}
    </section>
  )
}
