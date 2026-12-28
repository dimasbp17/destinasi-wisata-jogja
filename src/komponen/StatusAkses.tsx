import type { Destinasi } from '../data'
import { labelAkses, levelAkses, type LevelAkses } from '../data/akses'

const gaya: Record<LevelAkses, string> = {
  bisa: 'text-aman',
  hati: 'text-hati',
  motor: 'text-hati',
  tidak: 'text-awas',
  belum: 'text-redup',
}

export default function StatusAkses({ data }: { data: Destinasi }) {
  const level = levelAkses(data)
  return <span className={`font-bold ${gaya[level]}`}>{labelAkses[level]}</span>
}
