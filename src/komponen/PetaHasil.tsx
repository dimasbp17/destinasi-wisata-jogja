import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react'
import type { Destinasi, Kategori } from '../data'
import Peta from './Peta'
import type { PropsPetaDaftar } from './PetaDaftar'

function TidakTermuat({ onGagal }: PropsPetaDaftar) {
  useEffect(onGagal, [])
  return null
}

const PetaDaftar = lazy<ComponentType<PropsPetaDaftar>>(() => import('./PetaDaftar').catch(() => ({ default: TidakTermuat })))

/** Peta hasil saringan di halaman daftar, dengan peta skematis sebagai cadangan kalau gagal dimuat. */
export default function PetaHasil({ kategori, tampil }: { kategori?: Kategori; tampil: Destinasi[] }) {
  const [gagal, setGagal] = useState(false)
  const onGagal = useCallback(() => setGagal(true), [])
  if (gagal)
    return (
      <div className="max-w-xl">
        <Peta kategori={kategori} tampil={tampil} />
      </div>
    )
  return (
    <Suspense fallback={<div className="h-[max(26rem,72svh)] rounded-3xl bg-kabut" />}>
      <PetaDaftar tampil={tampil} tampilKategori={!kategori} onGagal={onGagal} />
    </Suspense>
  )
}
