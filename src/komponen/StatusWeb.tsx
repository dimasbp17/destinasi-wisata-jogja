import { useEffect, useState } from 'react'
import { pantauVersi } from '../pekerja/daftar'
import Ikon from './Ikon'
import { useOnline } from './useOnline'

/** Pemberitahuan kecil di bawah layar: sedang offline, atau ada versi baru. */
export default function StatusWeb() {
  const online = useOnline()
  const [pakai, setPakai] = useState<(() => void) | null>(null)
  const [tutup, setTutup] = useState(false)

  useEffect(() => pantauVersi((f) => setPakai(() => f)), [])
  useEffect(() => setTutup(false), [online, pakai])

  const teks = !online
    ? 'Sedang offline. Peta, cuaca, dan jarak baru butuh internet.'
    : pakai && 'Ada versi baru. Muat ulang untuk melihat data terbaru.'
  const tampil = !!teks && !tutup
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {tampil && (
        <div className="pointer-events-auto flex max-w-xl flex-wrap items-center gap-x-3 rounded-2xl bg-tinta py-1.5 pr-1.5 pl-5 text-base text-white shadow-lg">
          <p className="min-w-0 flex-1 basis-48 py-1.5 leading-snug">{teks}</p>
          {online && pakai && (
            <button type="button" className="tombol min-h-11" onClick={pakai}>
              Muat ulang
            </button>
          )}
          <button type="button" aria-label="Tutup pemberitahuan" className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-white/15" onClick={() => setTutup(true)}>
            <Ikon nama="tutup" />
          </button>
        </div>
      )}
    </div>
  )
}
