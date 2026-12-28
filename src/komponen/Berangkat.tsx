import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { perKategori, semuaDestinasi, type Destinasi, type Kategori } from '../data'
import { ambilRute, hitungTabel, kunci, type Rute, type Tabel, type Titik } from '../data/osrm'

type Tersimpan = { titik: Titik; tabel: Tabel }

type Nilai = {
  /** `null` berarti memakai titik bawaan, Rewulu Kulon. */
  titik: Titik | null
  /** Nama titik berangkat untuk dipakai di tengah kalimat. */
  asal: string
  semua: Destinasi[]
  perKategori: Record<Kategori, Destinasi[]>
  cari: (kategori: Kategori, slug: string | undefined) => Destinasi | undefined
  /** Menghitung ulang semua jarak. Titik lama tetap dipakai kalau gagal. */
  ganti: (titik: Titik) => Promise<void>
  kembalikan: () => void
}

const tempat = 'titik-berangkat'
const Konteks = createContext<Nilai | null>(null)

// Penyimpanan bisa diblokir browser. Titik tetap berlaku sampai halaman ditutup.
function simpan(isi: Tersimpan | null) {
  try {
    if (isi) localStorage.setItem(tempat, JSON.stringify(isi))
    else localStorage.removeItem(tempat)
  } catch {}
}

function muat(): Tersimpan | null {
  try {
    const isi = JSON.parse(localStorage.getItem(tempat) ?? 'null')
    return Number.isFinite(isi?.titik?.lat) && Number.isFinite(isi?.titik?.lon) && isi.tabel ? isi : null
  } catch {
    return null
  }
}

const lengkap = (t: Tabel) => semuaDestinasi.every((d) => Array.isArray(t[kunci(d)]))

function sesuaikan(daftar: Destinasi[], { titik, tabel }: Tersimpan): Destinasi[] {
  const asal = encodeURIComponent(`${titik.lat},${titik.lon}`)
  return daftar
    .map((d) => {
      const [km, menit] = tabel[kunci(d)]
      return { ...d, km, menit, maps: d.maps.replace(/origin=[^&]*/, `origin=${asal}`) }
    })
    .sort((a, b) => a.km - b.km || a.menit - b.menit)
    .map((d, i) => ({ ...d, urutan: i + 1 }))
}

export function PenyediaBerangkat({ children }: { children: ReactNode }) {
  const [awal] = useState(muat)
  const [aktif, setAktif] = useState(() => (awal && lengkap(awal.tabel) ? awal : null))

  const ganti = async (titik: Titik) => {
    const baru = { titik, tabel: await hitungTabel(titik, semuaDestinasi) }
    simpan(baru)
    setAktif(baru)
  }

  // Ada tempat baru sejak titik disimpan, jadi jaraknya dihitung ulang.
  useEffect(() => {
    if (awal && !lengkap(awal.tabel)) ganti(awal.titik).catch(() => {})
  }, [])

  const nilai = useMemo<Nilai>(() => {
    const per = aktif
      ? (Object.fromEntries(Object.entries(perKategori).map(([k, d]) => [k, sesuaikan(d, aktif)])) as typeof perKategori)
      : perKategori
    return {
      titik: aktif?.titik ?? null,
      asal: aktif ? 'titik berangkatmu' : 'Rewulu Kulon',
      semua: aktif ? Object.values(per).flat().sort((a, b) => a.km - b.km) : semuaDestinasi,
      perKategori: per,
      cari: (kategori, slug) => per[kategori].find((d) => d.slug === slug),
      ganti,
      kembalikan: () => {
        simpan(null)
        setAktif(null)
      },
    }
  }, [aktif])

  return <Konteks value={nilai}>{children}</Konteks>
}

export function useBerangkat() {
  const nilai = useContext(Konteks)
  if (!nilai) throw new Error('useBerangkat harus dipakai di dalam PenyediaBerangkat')
  return nilai
}

const ruteTersimpan = new Map<string, Rute>()

/** Garis dan nama jalan dari titik pilihan pengguna. Tidak meminta apa pun untuk titik bawaan. */
export function useRute(d: Destinasi | undefined): Rute | 'memuat' | 'gagal' | null {
  const { titik } = useBerangkat()
  const id = titik && d ? `${titik.lat},${titik.lon}>${kunci(d)}` : null
  const [hasil, setHasil] = useState<{ id: string; rute: Rute | 'gagal' } | null>(null)

  useEffect(() => {
    if (!id || !titik || !d || ruteTersimpan.has(id)) return
    let batal = false
    ambilRute(titik, d)
      .then((rute) => {
        ruteTersimpan.set(id, rute)
        return rute
      })
      .catch(() => 'gagal' as const)
      .then((rute) => !batal && setHasil({ id, rute }))
    return () => {
      batal = true
    }
  }, [id])

  if (!id) return null
  return ruteTersimpan.get(id) ?? (hasil?.id === id ? hasil.rute : 'memuat')
}
