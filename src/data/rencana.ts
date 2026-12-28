/** Rencana hanya menyimpan kunci tempat, seperti "pantai/drini". Infonya selalu diambil dari data web. */
export type Awan = { isi: string[]; diubah: number }
/** `uid` adalah akun terakhir yang disinkronkan dengan rencana di perangkat ini. */
export type Simpanan = Awan & { uid?: string }

export const maksRencana = 25
const kosong: Simpanan = { isi: [], diubah: 0 }

/** Membersihkan daftar dari luar (penyimpanan, tautan, database) supaya isinya pasti berupa kunci tempat. */
export const bersihkan = (isi: unknown): string[] =>
  Array.isArray(isi)
    ? [...new Set(isi.filter((k): k is string => typeof k === 'string' && /^[a-z]+\/[a-z0-9-]{1,80}$/.test(k)))].slice(0, maksRencana)
    : []

export function bacaSimpanan(teks: string | null): Simpanan {
  try {
    const s = JSON.parse(teks ?? 'null')
    if (!s) return kosong
    return { isi: bersihkan(s.isi), diubah: Number(s.diubah) || 0, ...(typeof s.uid === 'string' && { uid: s.uid }) }
  } catch {
    return kosong
  }
}

/** Menentukan rencana yang dipakai saat data dari akun `uid` diterima. `awan` bernilai `null` kalau akunnya belum punya rencana. */
export function gabung(lokal: Simpanan, awan: Awan | null, uid: string): Simpanan {
  // Rencana milik akun lain di perangkat yang sama tidak boleh ikut masuk ke akun ini.
  if (lokal.uid && lokal.uid !== uid) return awan ? { ...awan, uid } : { ...kosong, uid }
  if (!awan) return { ...lokal, uid }
  if (lokal.uid === uid) return awan.diubah > lokal.diubah ? { ...awan, uid } : lokal
  // Baru masuk: rencana yang dibuat sebelum masuk digabung, tidak ditimpa.
  const semua = bersihkan([...awan.isi, ...lokal.isi])
  return semua.length === awan.isi.length ? { ...awan, uid } : { isi: semua, diubah: Math.max(Date.now(), awan.diubah + 1), uid }
}

/** Membagi perjalanan pulang-pergi menjadi beberapa tautan, karena Google Maps membatasi jumlah titik singgah. */
export function tautanMaps(asal: string, tujuan: string[], maksSinggah: number): string[] {
  const titik = [asal, ...tujuan, asal]
  const hasil: string[] = []
  for (let i = 0; i < titik.length - 1; i += maksSinggah + 1) {
    const bagian = titik.slice(i, i + maksSinggah + 2)
    const p = new URLSearchParams({ api: '1', travelmode: 'driving', origin: bagian[0], destination: bagian.at(-1)! })
    if (bagian.length > 2) p.set('waypoints', bagian.slice(1, -1).join('|'))
    hasil.push(`https://www.google.com/maps/dir/?${p}`)
  }
  return hasil
}
