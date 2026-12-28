import type { LevelMobil } from '../data'

const gaya: Record<LevelMobil, string> = {
  bisa: 'text-aman',
  hati: 'text-hati',
  tidak: 'text-awas',
  belum: 'text-redup',
}

export const labelMobil: Record<LevelMobil, string> = {
  bisa: 'Mobil bisa',
  hati: 'Mobil bisa, hati-hati',
  tidak: 'Mobil tidak sampai lokasi',
  belum: 'Akses mobil belum jelas',
}

export default function StatusMobil({ level }: { level: LevelMobil }) {
  return <span className={`font-bold ${gaya[level]}`}>{labelMobil[level]}</span>
}
