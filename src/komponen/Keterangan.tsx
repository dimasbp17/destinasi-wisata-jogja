/** Daftar label dan isi, dipakai untuk biaya, akses, dan rencana. */
export default function Keterangan({ isi }: { isi: [string, string | null][] }) {
  return (
    <dl className="kotak mt-4 divide-y divide-garis px-5">
      {isi.map(([label, teks]) => (
        <div key={label} className="py-3 sm:grid sm:grid-cols-[11rem_1fr] sm:gap-4">
          <dt className="font-bold text-tinta">{label}</dt>
          <dd>{teks ?? <span className="text-redup">Belum ada datanya.</span>}</dd>
        </div>
      ))}
    </dl>
  )
}
