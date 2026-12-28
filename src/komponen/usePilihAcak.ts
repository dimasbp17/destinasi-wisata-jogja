import { useNavigate } from 'react-router-dom'
import { tautan, type Destinasi } from '../data'
import { useBerangkat } from './Berangkat'

/** Membuka satu tempat acak yang bisa dicapai mobil dan tidak sedang punya peringatan. */
export function usePilihAcak() {
  const navigate = useNavigate()
  const { semua } = useBerangkat()
  return (kecuali?: Destinasi) => {
    const layak = semua.filter((d) => d !== kecuali && d.mobil.level === 'bisa' && !d.tutup && !d.peringatan)
    navigate(tautan(layak[Math.floor(Math.random() * layak.length)]), { state: { acak: true } })
  }
}
