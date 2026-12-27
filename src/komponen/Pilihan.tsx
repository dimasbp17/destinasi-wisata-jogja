import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

export type Opsi = { nilai: string; label: string }

type Props = { label: string; opsi: Opsi[]; nilai: string; onGanti: (nilai: string) => void }

/** Pengganti <select>: fokus tetap di tombol, opsi aktif ditunjuk lewat aria-activedescendant. */
export default function Pilihan({ label, opsi, nilai, onGanti }: Props) {
  const id = useId()
  const tombol = useRef<HTMLButtonElement>(null)
  const daftar = useRef<HTMLUListElement>(null)
  const ketikan = useRef({ teks: '', waktu: 0 })
  const [buka, setBuka] = useState(false)
  const [aktif, setAktif] = useState(0)
  const terpilih = Math.max(0, opsi.findIndex((o) => o.nilai === nilai))

  useEffect(() => {
    if (buka) daftar.current?.scrollIntoView({ block: 'nearest' })
  }, [buka])

  useEffect(() => {
    if (buka) daftar.current?.children[aktif]?.scrollIntoView({ block: 'nearest' })
  }, [buka, aktif])

  const bukaDi = (i: number) => {
    setAktif(i)
    setBuka(true)
  }

  const pilih = (i: number) => {
    onGanti(opsi[i].nilai)
    setBuka(false)
  }

  // Mengetik huruf melompat ke opsi yang awalannya cocok, seperti <select> bawaan.
  const cariHuruf = (huruf: string) => {
    const kini = Date.now()
    const teks = (kini - ketikan.current.waktu < 600 ? ketikan.current.teks : '') + huruf.toLowerCase()
    ketikan.current = { teks, waktu: kini }
    const i = opsi.findIndex((o) => o.label.toLowerCase().startsWith(teks))
    if (i >= 0) bukaDi(i)
  }

  const saatTombol = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const akhir = opsi.length - 1
    if (e.key === 'Tab') {
      if (buka) pilih(aktif)
      return
    }
    if (e.key === 'Escape') setBuka(false)
    else if (e.key === 'Enter' || e.key === ' ') buka ? pilih(aktif) : bukaDi(terpilih)
    else if (e.key === 'ArrowDown') bukaDi(buka ? Math.min(aktif + 1, akhir) : terpilih)
    else if (e.key === 'ArrowUp') bukaDi(buka ? Math.max(aktif - 1, 0) : terpilih)
    else if (e.key === 'Home') bukaDi(0)
    else if (e.key === 'End') bukaDi(akhir)
    else if (e.key.length === 1) cariHuruf(e.key)
    else return
    e.preventDefault()
  }

  return (
    <div className="relative">
      <span id={`${id}-label`} className="mb-1 block text-base font-bold" onClick={() => tombol.current?.focus()}>
        {label}
      </span>
      <button
        ref={tombol}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label ${id}-nilai`}
        aria-haspopup="listbox"
        aria-expanded={buka}
        aria-controls={buka ? `${id}-daftar` : undefined}
        aria-activedescendant={buka ? `${id}-${aktif}` : undefined}
        onClick={() => {
          tombol.current?.focus()
          if (buka) setBuka(false)
          else bukaDi(terpilih)
        }}
        onKeyDown={saatTombol}
        onBlur={() => setBuka(false)}
        className={`isian flex cursor-pointer items-center justify-between gap-2 text-left ${buka ? 'border-laut bg-laut-muda' : ''} ${nilai ? 'border-laut font-bold text-laut' : ''}`}
      >
        <span id={`${id}-nilai`} className="truncate">
          {opsi[terpilih].label}
        </span>
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className={`size-4 shrink-0 fill-none stroke-laut stroke-2 transition-transform motion-reduce:transition-none ${buka ? 'rotate-180' : ''}`}
        >
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {buka && (
        <ul
          ref={daftar}
          id={`${id}-daftar`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute top-full right-0 z-20 mt-2 max-h-80 w-full min-w-full scroll-my-3 space-y-0.5 overflow-y-auto rounded-2xl border border-garis bg-white p-1.5 shadow-lg shadow-laut/15 sm:w-max"
        >
          {opsi.map((o, i) => (
            <li
              key={o.nilai}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === terpilih}
              onClick={() => pilih(i)}
              onMouseMove={() => i !== aktif && setAktif(i)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl px-3 text-base ${i === aktif ? 'bg-laut-muda' : ''} ${i === terpilih ? 'font-bold text-laut' : ''}`}
            >
              {o.label}
              {i === terpilih && (
                <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-laut stroke-2">
                  <path d="m3 8.5 3.5 3.5L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
