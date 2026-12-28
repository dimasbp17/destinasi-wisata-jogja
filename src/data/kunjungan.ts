import { bersihkan } from './rencana'

/** `tanggal` berbentuk "2026-12-28", atau kosong kalau tidak ingat. */
export type Kunjungan = { sudah: boolean; tanggal: string; catatan: string; diubah: number }
/** Kuncinya sama dengan rencana, seperti "pantai/drini". Yang dihapus tetap disimpan kosong, supaya ikut terhapus di perangkat lain. */
export type SemuaKunjungan = Record<string, Kunjungan>
export type SimpananKunjungan = { tempat: SemuaKunjungan; uid?: string }

export const maksCatatan = 1000
export const kunjunganKosong: Kunjungan = { sudah: false, tanggal: '', catatan: '', diubah: 0 }

export function rapikanKunjungan(d: any): SemuaKunjungan {
  if (!d || typeof d !== 'object') return {}
  return Object.fromEntries(
    Object.entries<any>(d)
      .filter(([k, v]) => bersihkan([k]).length && v && typeof v === 'object')
      .map(([k, v]) => [
        k,
        {
          sudah: v.sudah === true,
          tanggal: /^\d{4}-\d{2}-\d{2}$/.test(v.tanggal) ? v.tanggal : '',
          catatan: typeof v.catatan === 'string' ? v.catatan.slice(0, maksCatatan) : '',
          diubah: Number(v.diubah) || 0,
        },
      ]),
  )
}

export function bacaKunjungan(teks: string | null): SimpananKunjungan {
  try {
    const s = JSON.parse(teks ?? 'null')
    return { tempat: rapikanKunjungan(s?.tempat), ...(typeof s?.uid === 'string' && { uid: s.uid }) }
  } catch {
    return { tempat: {} }
  }
}

/** Isi `a` yang lebih baru daripada di `b`. */
export const lebihBaru = (a: SemuaKunjungan, b: SemuaKunjungan): SemuaKunjungan =>
  Object.fromEntries(Object.entries(a).filter(([k, v]) => v.diubah > (b[k]?.diubah ?? 0)))

/** Tiap tempat dibandingkan sendiri, jadi catatan dari dua perangkat tidak saling menimpa. */
export function gabungKunjungan(lokal: SimpananKunjungan, awan: SemuaKunjungan, uid: string): SimpananKunjungan {
  // Catatan akun lain di perangkat yang sama tidak boleh ikut masuk ke akun ini.
  if (lokal.uid && lokal.uid !== uid) return { tempat: awan, uid }
  return { tempat: { ...awan, ...lebihBaru(lokal.tempat, awan) }, uid }
}
