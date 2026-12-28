import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react'
import type { Destinasi } from '../data'
import type { Rute } from '../data/osrm'
import Peta from './Peta'
import type { PropsPetaJalan } from './PetaJalan'

function TidakTermuat({ onGagal }: PropsPetaJalan) {
  useEffect(onGagal, [])
  return null
}

const PetaJalan = lazy<ComponentType<PropsPetaJalan>>(() => import('./PetaJalan').catch(() => ({ default: TidakTermuat })))

type Props = { data: Destinasi; rute: Rute | 'memuat' | 'gagal' | null }

/** Peta OpenStreetMap, dengan peta skematis sebagai pengganti saat dimuat atau gagal. */
export default function PetaDetail({ data, rute }: Props) {
  const [gagal, setGagal] = useState(false)
  const onGagal = useCallback(() => setGagal(true), [])
  const skema = (
    <div className="h-56 overflow-hidden [&>svg]:size-full [&>svg]:bg-kabut">
      <Peta kategori={data.kategori} terpilih={data} rute={rute} />
    </div>
  )
  if (gagal) return skema
  return (
    <Suspense fallback={skema}>
      <PetaJalan data={data} rute={rute} onGagal={onGagal} />
    </Suspense>
  )
}
