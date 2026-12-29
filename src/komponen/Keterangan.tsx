import TeksRapi from './TeksRapi'

/** Daftar label dan isi. Label yang belum ada datanya dikumpulkan di baris terakhir. */
export default function Keterangan({ isi }: { isi: [string, string | null][] }) {
  const kosong = isi.filter(([, teks]) => !teks).map(([label]) => label)
  return (
    <dl className="mt-5 divide-y divide-garis border-y border-garis">
      {isi.map(
        ([label, teks]) =>
          teks && (
            <div key={label} className="py-4 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
              <dt className="text-redup">{label}</dt>
              <dd className="mt-0.5 min-w-0 sm:mt-0">
                <TeksRapi teks={teks} utama />
              </dd>
            </div>
          ),
      )}
      {kosong.length > 0 && (
        <div className="py-4 text-redup">
          <dt className="inline">Belum ada datanya: </dt>
          <dd className="inline">{kosong.join(', ').toLowerCase()}.</dd>
        </div>
      )}
    </dl>
  )
}
