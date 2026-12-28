const seimbang = (t: string) => (t.match(/\(/g) ?? []).length === (t.match(/\)/g) ?? []).length

/** Memecah paragraf menjadi kalimat. Singkatan seperti "Prof." dan isi tanda kurung tidak ikut dipecah. */
export function pecahKalimat(teks: string): string[] {
  const hasil: string[] = []
  for (const k of teks.split(/(?<=(?:[a-z)\d%]{2}|[A-Z]{3}|[A-Z]\))\.)(?<!Prof\.)\s+(?=[A-Z±])/)) {
    if (hasil.length && !seimbang(hasil.at(-1)!)) hasil[hasil.length - 1] += ` ${k}`
    else hasil.push(k)
  }
  return hasil.flatMap(pecahTitikKoma)
}

/** "A; b" menjadi dua poin. Kalimat dengan banyak titik koma dibiarkan, karena biasanya berupa daftar. */
function pecahTitikKoma(kalimat: string): string[] {
  const bagian = kalimat.split('; ')
  if (bagian.length !== 2 || bagian.some((b) => b.length < 20 || !seimbang(b))) return [kalimat]
  return [`${bagian[0]}.`, bagian[1][0].toUpperCase() + bagian[1].slice(1)]
}

/** Kalimat berpola "Pembuka: a; b; c." menjadi pembuka dan daftarnya. */
export function daftarDalam(kalimat: string): { pembuka: string; isi: string[] } | null {
  const [, pembuka, sisa] = /^([^:;]+): (.+)$/.exec(kalimat) ?? []
  const isi = sisa?.split('; ') ?? []
  return isi.length > 2 && isi.every(seimbang) ? { pembuka: `${pembuka}:`, isi: isi.map((t) => t.replace(/\.$/, '')) } : null
}

export type Potongan = { teks: string; jenis: 'biasa' | 'penting' | 'sumber' }

/** Menandai harga dan jam supaya cepat terlihat, serta sumber dalam kurung supaya tidak mengganggu. */
export function potong(kalimat: string): Potongan[] {
  const pola = /(\([^()]*(?:\b(?:19|20)\d\d\b|situs resmi|blog|peta|OpenStreetMap|Wikipedia|Traveloka|Wanderlog)[^()]*\))|((?:± ?)?Rp ?\d[\d.]*(?: ?[–-] ?(?:Rp ?)?\d[\d.]*)?(?: ribu| juta)?|\b[0-2]?\d\.[0-5]\d\b(?! ?(?:ribu|km|m\b|\d))(?: ?[–-] ?[0-2]?\d\.[0-5]\d\b)?|\b[Gg]ratis\b)/g
  const hasil: Potongan[] = []
  let akhir = 0
  for (const m of kalimat.matchAll(pola)) {
    if (m.index > akhir) hasil.push({ teks: kalimat.slice(akhir, m.index), jenis: 'biasa' })
    hasil.push({ teks: m[0], jenis: m[1] ? 'sumber' : 'penting' })
    akhir = m.index + m[0].length
  }
  if (akhir < kalimat.length) hasil.push({ teks: kalimat.slice(akhir), jenis: 'biasa' })
  return hasil
}
