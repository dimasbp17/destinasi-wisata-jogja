import type { Kendaraan } from './akses'
import { biayaBawaan, rapikanBiaya, type Biaya } from './biaya'

/** Satu hari perjalanan: berangkat dari titik berangkat, lalu pulang lagi. `isi` berupa kunci tempat, seperti "pantai/drini". */
export type Hari = { /** Seperti "2026-12-28", atau kosong kalau belum ditentukan. */ tanggal: string; jam: string; isi: string[] }
/** Rencana hanya menyimpan kunci tempat dan jadwalnya. Info tempat selalu diambil dari data web. */
export type Awan = {
  hari: Hari[]
  /** Lama singgah dalam menit. Hanya berisi tempat yang diubah dari `singgahBawaan`. */
  singgah: Record<string, number>
  biaya: Biaya
  diubah: number
}
/** `uid` adalah akun terakhir yang disinkronkan dengan rencana di perangkat ini. */
export type Simpanan = Awan & { uid?: string }

export const maksRencana = 25
export const singgahBawaan = 60
export const jamBawaan = '08:00'
const kosong: Simpanan = { hari: [], singgah: {}, biaya: biayaBawaan, diubah: 0 }

/** Membersihkan daftar dari luar (penyimpanan, tautan, database) supaya isinya pasti berupa kunci tempat. */
export const bersihkan = (isi: unknown): string[] =>
  Array.isArray(isi)
    ? [...new Set(isi.filter((k): k is string => typeof k === 'string' && /^[a-z-]+\/[a-z0-9-]{1,80}$/.test(k)))].slice(0, maksRencana)
    : []

export const semuaIsi = (hari: Hari[]) => hari.flatMap((h) => h.isi)

const tanggalSah = (t: unknown) => typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t))

/** Hari setelah `tanggal`. */
export const besok = (tanggal: string) => new Date(Date.parse(tanggal) + 86400000).toISOString().slice(0, 10)

/** Tanggal yang sama atau mundur dari hari sebelumnya digeser maju. */
export function urutkanTanggal(hari: Hari[]): Hari[] {
  let lalu = ''
  return hari.map((h) => {
    const tanggal = h.tanggal && lalu && h.tanggal <= lalu ? besok(lalu) : h.tanggal
    lalu = tanggal || lalu
    return { ...h, tanggal }
  })
}

/** Membuang tempat ganda, jam yang salah, dan hari yang kosong. */
export function rapikan(hari: unknown): Hari[] {
  if (!Array.isArray(hari)) return []
  const boleh = new Set(bersihkan(hari.flatMap((h) => (Array.isArray(h?.isi) ? h.isi : []))))
  return hari
    .map((h) => ({
      tanggal: tanggalSah(h?.tanggal) ? (h.tanggal as string) : '',
      jam: /^([01]\d|2[0-3]):[0-5]\d$/.test(h?.jam) ? (h.jam as string) : jamBawaan,
      isi: bersihkan(h?.isi).filter((k) => boleh.delete(k)),
    }))
    .filter((h) => h.isi.length)
}

/** Data dari penyimpanan atau database. Rencana versi awal hanya punya `isi`, tanpa pembagian hari. */
export function bacaAwan(d: any): Awan {
  const singgah = Object.entries(d?.singgah ?? {}).filter(
    (e): e is [string, number] => bersihkan([e[0]]).length > 0 && Number.isInteger(e[1]) && (e[1] as number) > 0 && (e[1] as number) <= 1440,
  )
  return { hari: rapikan(d?.hari ?? [{ isi: d?.isi }]), singgah: Object.fromEntries(singgah), biaya: rapikanBiaya(d?.biaya), diubah: Number(d?.diubah) || 0 }
}

export function bacaSimpanan(teks: string | null): Simpanan {
  try {
    const s = JSON.parse(teks ?? 'null')
    return s ? { ...bacaAwan(s), ...(typeof s.uid === 'string' && { uid: s.uid }) } : kosong
  } catch {
    return kosong
  }
}

/** Menyesuaikan pembagian hari dengan daftar tempat yang baru. Tempat tambahan masuk ke hari terakhir. */
export function sesuaikanIsi(hari: Hari[], isi: string[]): Hari[] {
  const lama = new Set(semuaIsi(hari))
  const tambahan = isi.filter((k) => !lama.has(k))
  const sisa = hari.map((h) => ({ ...h, isi: h.isi.filter((k) => isi.includes(k)) })).filter((h) => h.isi.length)
  if (!sisa.length) return rapikan([{ ...hari[0], isi: tambahan }])
  return rapikan(sisa.map((h, i) => (i === sisa.length - 1 ? { ...h, isi: [...h.isi, ...tambahan] } : h)))
}

/** Memindahkan satu tempat ke atas (-1) atau ke bawah (1). Di ujung hari, tempatnya pindah ke hari sebelah. */
export function geser(hari: Hari[], h: number, i: number, arah: -1 | 1): Hari[] {
  const baru = hari.map((x) => ({ ...x, isi: [...x.isi] }))
  const [k] = baru[h].isi.splice(i, 1)
  if (i + arah >= 0 && i + arah < hari[h].isi.length) baru[h].isi.splice(i + arah, 0, k)
  else if (arah < 0) baru[h - 1]?.isi.push(k)
  else baru[h + 1]?.isi.unshift(k)
  return semuaIsi(baru).length === semuaIsi(hari).length ? rapikan(baru) : hari
}

/** Memulai hari baru dari tempat ke-`i` pada hari ke-`h`. */
export const pisah = (hari: Hari[], h: number, i: number): Hari[] =>
  urutkanTanggal(rapikan(hari.flatMap((x, n) => (n === h ? [{ ...x, isi: x.isi.slice(0, i) }, { ...x, isi: x.isi.slice(i) }] : [x]))))

/** Menggabungkan hari ke-`h` dengan hari sebelumnya. */
export const satukan = (hari: Hari[], h: number): Hari[] =>
  hari.flatMap((x, n) => (n === h ? [] : n === h - 1 ? [{ ...x, isi: [...x.isi, ...hari[h].isi] }] : [x]))

/** Bagian `isi` di tautan: tempat dipisah koma, hari dipisah garis bawah. */
export const keTautan = (hari: Hari[]) => hari.map((h) => h.isi.join()).join('_')
export const dariTeksTautan = (teks: string | null): Hari[] => rapikan((teks ?? '').split('_').map((h) => ({ isi: h.split(',') })))

/** Menit sejak tengah malam: jam tiba dan pergi di tiap tempat, lalu jam tiba kembali. */
export function susunJadwal(jam: string, kaki: [km: number, menit: number][], lama: number[]) {
  const [j, m] = jam.split(':').map(Number)
  let kini = j * 60 + m
  const singgah = lama.map((l, i) => {
    const tiba = kini + kaki[i][1]
    kini = tiba + l
    return { tiba, pergi: kini }
  })
  return { singgah, pulang: kini + kaki[lama.length][1] }
}

/** Menentukan rencana yang dipakai saat data dari akun `uid` diterima. `awan` bernilai `null` kalau akunnya belum punya rencana. */
export function gabung(lokal: Simpanan, awan: Awan | null, uid: string): Simpanan {
  // Rencana milik akun lain di perangkat yang sama tidak boleh ikut masuk ke akun ini.
  if (lokal.uid && lokal.uid !== uid) return awan ? { ...awan, uid } : { ...kosong, uid }
  if (!awan) return { ...lokal, uid }
  if (lokal.uid === uid) return awan.diubah > lokal.diubah ? { ...awan, uid } : lokal
  // Baru masuk: rencana yang dibuat sebelum masuk digabung, tidak ditimpa.
  const diAwan = semuaIsi(awan.hari)
  if (!diAwan.length) return semuaIsi(lokal.hari).length ? { ...lokal, diubah: Math.max(Date.now(), awan.diubah + 1), uid } : { ...awan, uid }
  const semua = bersihkan([...diAwan, ...semuaIsi(lokal.hari)])
  if (semua.length === diAwan.length) return { ...awan, uid }
  return {
    hari: sesuaikanIsi(awan.hari, semua),
    singgah: { ...lokal.singgah, ...awan.singgah },
    biaya: awan.biaya,
    diubah: Math.max(Date.now(), awan.diubah + 1),
    uid,
  }
}

/**
 * Membagi perjalanan menjadi beberapa tautan, karena Google Maps membatasi jumlah titik singgah.
 * Tanpa `asal`, Google Maps memakai lokasi perangkat dan rutenya tidak kembali ke awal.
 */
export function tautanMaps(asal: string | null, tujuan: string[], maksSinggah: number, kendaraan: Kendaraan): string[] {
  const titik = asal ? [asal, ...tujuan, asal] : ['', ...tujuan]
  const hasil: string[] = []
  for (let i = 0; i < titik.length - 1; i += maksSinggah + 1) {
    const bagian = titik.slice(i, i + maksSinggah + 2)
    const p = new URLSearchParams({ api: '1', travelmode: kendaraan === 'motor' ? 'two-wheeler' : 'driving', destination: bagian.at(-1)! })
    if (bagian[0]) p.set('origin', bagian[0])
    if (bagian.length > 2) p.set('waypoints', bagian.slice(1, -1).join('|'))
    hasil.push(`https://www.google.com/maps/dir/?${p}`)
  }
  return hasil
}
