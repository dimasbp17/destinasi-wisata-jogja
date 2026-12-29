import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import type { Destinasi } from '../data'
import type { Biaya } from '../data/biaya'
import type { Akun } from '../data/firebase'
import type { Kunjungan, SemuaKunjungan } from '../data/kunjungan'
import { kunci, simpanKaki } from '../data/osrm'
import { bacaSimpanan, bersihkan, gabung, maksRencana, rapikan, semuaIsi, sesuaikanIsi, type Hari, type Simpanan } from '../data/rencana'
import Ikon from './Ikon'
import { useSimpanKunjungan } from './useSimpanKunjungan'

type Nilai = {
  isi: string[]
  hari: Hari[]
  singgah: Record<string, number>
  /** Menambah atau menghapus tempat. Pembagian hari yang ada dipertahankan. */
  atur: (isi: string[]) => void
  /** Mengganti pembagian hari, jam berangkat, atau urutannya. */
  aturHari: (hari: Hari[]) => void
  aturSinggah: (kunci: string, menit: number) => void
  biaya: Biaya
  aturBiaya: (ubahan: Partial<Biaya>) => void
  kunjungan: SemuaKunjungan
  aturKunjungan: (kunci: string, ubahan: Partial<Kunjungan>) => void
  akun: Akun | null
  /** Pesan kalau masuk atau sinkron gagal. */
  galat: string
  masuk: () => Promise<void>
  /** Keluar dan menghapus rencana serta catatan dari browser ini. Yang di akun tetap ada. */
  keluar: () => Promise<void>
  /** Menghapus akun beserta isinya, di server dan di browser ini. Hasilnya `false` kalau dibatalkan, dan melempar pesan kalau gagal. */
  hapusAkun: () => Promise<boolean>
  /** Menghapus rencana dan catatan dari browser ini saja. */
  kosongkan: () => void
  /** Memuat Firebase lebih awal, supaya jendela masuk tidak diblokir browser. */
  siapkanAkun: () => void
}

const tempat = 'rencana'
const penandaMasuk = 'rencana-masuk'
const Konteks = createContext<Nilai | null>(null)

// Penyimpanan bisa diblokir browser. Rencana tetap berlaku sampai halaman ditutup.
const baca = (nama: string) => {
  try {
    return localStorage.getItem(nama)
  } catch {
    return null
  }
}
const tulis = (nama: string, isi: string) => {
  try {
    localStorage.setItem(nama, isi)
  } catch {}
}

const pesanMasuk: Record<string, string> = {
  'auth/popup-blocked': 'Jendela masuk diblokir browser. Izinkan pop-up, lalu coba lagi.',
  'auth/unauthorized-domain': 'Alamat web ini belum diizinkan di Firebase (Authentication, Settings, Authorized domains).',
  'auth/user-mismatch': 'Akun Google yang dipilih berbeda. Pilih akun yang sedang dipakai di sini.',
  'auth/network-request-failed': 'Tidak ada sambungan. Cek internet, lalu coba lagi.',
}

const dibatalkan = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']
const gagalSinkron = 'Belum bisa disinkronkan. Perubahanmu tetap tersimpan di perangkat ini.'
const pustaka = () => import('../data/firebase')

export function PenyediaRencana({ children }: { children: ReactNode }) {
  const [simpanan, setSimpanan] = useState(() => bacaSimpanan(baca(tempat)))
  const [pakaiAkun, setPakaiAkun] = useState(() => baca(penandaMasuk) === '1')
  const [akun, setAkun] = useState<Akun | null>(null)
  const [siap, setSiap] = useState(false)
  const [galat, setGalat] = useState('')
  const diAwan = useRef(0)
  /** Versi terakhir yang pasti sudah sampai di server. */
  const diterima = useRef(0)
  // Selama akun dihapus, sinkron dihentikan supaya datanya tidak terkirim lagi.
  const [menghapus, setMenghapus] = useState(false)
  const uid = menghapus ? undefined : akun?.uid
  const kosongkan = () => {
    setSimpanan(bacaSimpanan(null))
    simpanKaki(null)
    catatan.kosongkan()
  }
  /** Akunnya dihapus dari perangkat lain: yang di sini ikut dihapus, bukan dikirim ulang. */
  const saatDihapus = useRef(() => {})
  saatDihapus.current = () => {
    kosongkan()
    pustaka()
      .then((f) => f.keluar())
      .catch(() => {})
  }
  const catatan = useSimpanKunjungan(uid, () => setGalat(gagalSinkron), () => saatDihapus.current())

  useEffect(() => tulis(tempat, JSON.stringify(simpanan)), [simpanan])

  // Rencana diubah di tab lain.
  useEffect(() => {
    const saat = (e: StorageEvent) => {
      if (e.key !== tempat) return
      const baru = bacaSimpanan(e.newValue)
      setSimpanan((s) => (baru.diubah > s.diubah || baru.uid !== s.uid ? baru : s))
    }
    window.addEventListener('storage', saat)
    return () => window.removeEventListener('storage', saat)
  }, [])

  useEffect(() => {
    if (!pakaiAkun) return
    let lepas: (() => void) | undefined
    let batal = false
    pustaka()
      .then((f) => {
        if (!batal)
          lepas = f.pantauAkun((a) => {
            setAkun(a)
            tulis(penandaMasuk, a ? '1' : '')
          })
      })
      .catch(() => {})
    return () => {
      batal = true
      lepas?.()
    }
  }, [pakaiAkun])

  useEffect(() => {
    setSiap(false)
    diterima.current = 0
    if (!uid) return
    let lepas: (() => void) | undefined
    let batal = false
    pustaka().then((f) => {
      if (batal) return
      lepas = f.pantauRencana(
        uid,
        (awan) => {
          diAwan.current = diterima.current = awan?.diubah ?? 0
          setSimpanan((s: Simpanan) => gabung(s, awan, uid))
          setSiap(true)
          setGalat('')
        },
        () => setGalat(gagalSinkron),
        () => saatDihapus.current(),
      )
    })
    return () => {
      batal = true
      lepas?.()
    }
  }, [uid])

  useEffect(() => {
    if (!siap || !uid || simpanan.uid !== uid || simpanan.diubah <= diAwan.current) return
    diAwan.current = simpanan.diubah
    pustaka()
      .then((f) => f.kirimRencana(uid, simpanan))
      .then(() => {
        diterima.current = Math.max(diterima.current, simpanan.diubah)
      })
      .catch(() => setGalat(gagalSinkron))
  }, [simpanan, siap, uid])

  const ubah = useCallback(
    (f: (s: Simpanan) => Partial<Simpanan>) => setSimpanan((s) => ({ ...s, ...f(s), diubah: Math.max(Date.now(), s.diubah + 1) })),
    [],
  )

  const nilai = useMemo<Nilai>(
    () => ({
      isi: semuaIsi(simpanan.hari),
      hari: simpanan.hari,
      singgah: simpanan.singgah,
      biaya: simpanan.biaya,
      aturBiaya: (b) => ubah((s) => ({ biaya: { ...s.biaya, ...b } })),
      atur: (isi) =>
        ubah((s) => {
          const baru = bersihkan(isi)
          return { hari: sesuaikanIsi(s.hari, baru), singgah: Object.fromEntries(Object.entries(s.singgah).filter(([k]) => baru.includes(k))) }
        }),
      aturHari: (hari) => ubah(() => ({ hari: rapikan(hari) })),
      aturSinggah: (k, menit) => ubah((s) => ({ singgah: { ...s.singgah, [k]: menit } })),
      kunjungan: catatan.kunjungan,
      aturKunjungan: catatan.ubah,
      akun,
      galat,
      siapkanAkun: () => setPakaiAkun(true),
      masuk: async () => {
        setGalat('')
        setPakaiAkun(true)
        try {
          await (await pustaka()).masuk()
        } catch (e) {
          const kode = (e as { code?: string }).code ?? ''
          if (dibatalkan.includes(kode)) return
          setGalat(pesanMasuk[kode] ?? 'Belum bisa masuk. Kalau web ini dibuka dari dalam WhatsApp atau Instagram, buka lewat browser biasa.')
        }
      },
      keluar: async () => {
        const belumTerkirim = simpanan.diubah > diterima.current || catatan.belumTerkirim
        if (belumTerkirim && !window.confirm('Perubahan terakhir mungkin belum tersimpan di akunmu dan akan hilang. Tetap keluar?')) return
        setGalat('')
        try {
          await (await pustaka()).keluar()
          kosongkan()
        } catch {
          setGalat('Belum bisa keluar. Coba lagi.')
        }
      },
      hapusAkun: async () => {
        try {
          const f = await pustaka()
          await f.pastikanPemilik()
          // Langsung diterapkan, supaya sinkronnya sudah berhenti sebelum datanya dihapus.
          flushSync(() => setMenghapus(true))
          await f.hapusAkun()
          kosongkan()
          return true
        } catch (e) {
          const kode = (e as { code?: string }).code ?? ''
          if (dibatalkan.includes(kode)) return false
          throw new Error(pesanMasuk[kode] ?? 'Akunmu belum bisa dihapus. Coba lagi.')
        } finally {
          setMenghapus(false)
        }
      },
      kosongkan,
    }),
    [simpanan, akun, galat, ubah, catatan.kunjungan, catatan.belumTerkirim],
  )

  return <Konteks value={nilai}>{children}</Konteks>
}

export function useRencana() {
  const nilai = useContext(Konteks)
  if (!nilai) throw new Error('useRencana harus dipakai di dalam PenyediaRencana')
  return nilai
}

/** Tombol tambah atau hapus dari rencana. `lebar` untuk tombol bertulisan, selain itu hanya ikon. */
export function TombolRencana({ data: d, lebar = false, className = '' }: { data: Destinasi; lebar?: boolean; className?: string }) {
  const { isi, atur } = useRencana()
  const k = kunci(d)
  const ada = isi.includes(k)
  const penuh = !ada && isi.length >= maksRencana
  const saatKlik = () => atur(ada ? isi.filter((x) => x !== k) : [...isi, k])
  const teks = ada ? 'Hapus dari rencana' : penuh ? `Rencana penuh (${maksRencana} tempat)` : 'Tambah ke rencana'
  if (lebar)
    return (
      <button type="button" onClick={saatKlik} disabled={penuh} className={`tombol-garis ${className}`}>
        <Ikon nama={ada ? 'centang' : 'tambah'} className={`size-5 ${ada ? 'text-aman' : ''}`} />
        {teks}
      </button>
    )
  return (
    <button
      type="button"
      onClick={saatKlik}
      disabled={penuh}
      aria-label={`${teks}: ${d.nama}`}
      title={teks}
      className={`grid size-11 cursor-pointer place-items-center rounded-full border disabled:cursor-default disabled:opacity-50 ${
        ada ? 'border-aksen bg-aksen text-white hover:bg-aksen-tua' : 'border-garis bg-white text-tinta hover:border-aksen hover:text-aksen'
      } ${className}`}
    >
      <Ikon nama={ada ? 'centang' : 'tambah'} />
    </button>
  )
}
