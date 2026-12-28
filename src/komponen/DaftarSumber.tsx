import type { Sumber } from '../data'

export default function DaftarSumber({ sumber }: { sumber: Sumber[] }) {
  return (
    <details className="kotak mt-10 px-5 py-2">
      <summary className="cursor-pointer py-2 font-bold text-tinta">Sumber data ({sumber.length})</summary>
      <ul className="daftar mt-1 pb-3 text-base">
        {sumber.map((s) => (
          <li key={s.url} className="wrap-anywhere">
            <a className="tautan" href={s.url} target="_blank" rel="noreferrer">
              {s.judul}
            </a>
            {s.tahun ? ` (${s.tahun})` : ''}
          </li>
        ))}
      </ul>
    </details>
  )
}
