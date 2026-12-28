import { useEffect, useState } from 'react'
import type { Destinasi } from '../data'
import { ambilCuaca, kunciCuaca, type Cuaca } from '../data/cuaca'

/** Prakiraan tiap tempat. Tidak meminta apa pun kalau daftarnya kosong. */
export function useCuaca(tempat: Destinasi[]): { cari: (d: Destinasi) => Cuaca | undefined; gagal: boolean } {
  const [hasil, setHasil] = useState<Map<string, Cuaca>>(new Map())
  const [gagal, setGagal] = useState(false)
  const id = tempat.map(kunciCuaca).sort().join(';')

  useEffect(() => {
    if (!tempat.length) return
    let batal = false
    setGagal(false)
    ambilCuaca(tempat.map((d) => ({ lat: d.lat, lon: d.lon, laut: d.kategori === 'pantai' })))
      .then((h) => !batal && setHasil(h))
      .catch(() => !batal && setGagal(true))
    return () => {
      batal = true
    }
  }, [id])

  return { cari: (d) => hasil.get(kunciCuaca(d)), gagal }
}
