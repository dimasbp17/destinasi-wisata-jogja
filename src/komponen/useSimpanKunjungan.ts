import { useCallback, useEffect, useRef, useState } from 'react'
import { bacaKunjungan, gabungKunjungan, kunjunganKosong, lebihBaru, type Kunjungan, type SemuaKunjungan } from '../data/kunjungan'

const tempat = 'kunjungan'

/** Menyimpan tanda dikunjungi dan catatan di browser, lalu menyinkronkannya kalau `uid` terisi. */
export function useSimpanKunjungan(uid: string | undefined, saatGagal: () => void, saatDihapus: () => void) {
  const [simpanan, setSimpanan] = useState(() => {
    try {
      return bacaKunjungan(localStorage.getItem(tempat))
    } catch {
      return bacaKunjungan(null)
    }
  })
  /** Isi terakhir di server. `null` selama belum diterima. */
  const [awan, setAwan] = useState<SemuaKunjungan | null>(null)
  const gagal = useRef(saatGagal)
  gagal.current = saatGagal
  const dihapus = useRef(saatDihapus)
  dihapus.current = saatDihapus

  // Penyimpanan bisa diblokir browser. Catatan tetap berlaku sampai halaman ditutup.
  useEffect(() => {
    try {
      localStorage.setItem(tempat, JSON.stringify(simpanan))
    } catch {}
  }, [simpanan])

  // Diubah di tab lain.
  useEffect(() => {
    const saat = (e: StorageEvent) => {
      if (e.key !== tempat) return
      const baru = bacaKunjungan(e.newValue)
      setSimpanan((s) => {
        if (baru.uid !== s.uid) return baru
        const ubahan = lebihBaru(baru.tempat, s.tempat)
        return Object.keys(ubahan).length ? { ...s, tempat: { ...s.tempat, ...ubahan } } : s
      })
    }
    window.addEventListener('storage', saat)
    return () => window.removeEventListener('storage', saat)
  }, [])

  useEffect(() => {
    setAwan(null)
    if (!uid) return
    let lepas: (() => void) | undefined
    let batal = false
    import('../data/firebase').then((f) => {
      if (batal) return
      lepas = f.pantauKunjungan(
        uid,
        (isi) => {
          setAwan(isi)
          setSimpanan((s) => gabungKunjungan(s, isi, uid))
        },
        () => gagal.current(),
        () => dihapus.current(),
      )
    })
    return () => {
      batal = true
      lepas?.()
    }
  }, [uid])

  // Dikirim setelah berhenti mengetik, dan hanya tempat yang berubah.
  useEffect(() => {
    if (!uid || !awan || simpanan.uid !== uid) return
    const ubahan = lebihBaru(simpanan.tempat, awan)
    if (!Object.keys(ubahan).length) return
    const jeda = setTimeout(
      () =>
        import('../data/firebase')
          .then((f) => f.kirimKunjungan(uid, ubahan))
          .catch(() => gagal.current()),
      1000,
    )
    return () => clearTimeout(jeda)
  }, [simpanan, awan, uid])

  const ubah = useCallback(
    (kunci: string, ubahan: Partial<Kunjungan>) =>
      setSimpanan((s) => {
        const lama = s.tempat[kunci] ?? kunjunganKosong
        return { ...s, tempat: { ...s.tempat, [kunci]: { ...lama, ...ubahan, diubah: Math.max(Date.now(), lama.diubah + 1) } } }
      }),
    [],
  )

  return {
    kunjungan: simpanan.tempat,
    ubah,
    belumTerkirim: Object.keys(lebihBaru(simpanan.tempat, awan ?? {})).length > 0,
    kosongkan: useCallback(() => setSimpanan({ tempat: {} }), []),
  }
}
