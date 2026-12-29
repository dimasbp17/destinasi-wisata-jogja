import type { Destinasi } from './index'
import { hitungBiaya, biayaBawaan, tiketSehari } from './biaya'

/** `hari` berisi kunci tempat, sudah diurutkan menurut letaknya. `foto` adalah tempat yang fotonya dipakai. */
export type Contoh = { judul: string; ket: string; foto: string; hari: string[][] }

const semuaContoh: Contoh[] = [
  {
    judul: 'Sehari di pantai Gunungkidul',
    ket: 'Lima pantai yang berdekatan, dari barat ke timur. Satu tiket berlaku untuk semuanya.',
    foto: 'pantai/drini',
    hari: [['pantai/baron', 'pantai/sepanjang', 'pantai/drini', 'pantai/krakal', 'pantai/indrayanti']],
  },
  {
    judul: 'Candi di sekitar Prambanan',
    ket: 'Empat candi, lalu ditutup di Tebing Breksi. Jalan ke Candi Ijo curam dan berkelok.',
    foto: 'candi/prambanan',
    hari: [['candi/kalasan', 'candi/prambanan', 'candi/plaosan', 'candi/ijo', 'alam/tebing-breksi']],
  },
  {
    judul: 'Keraton dan museum di pusat kota',
    ket: 'Semuanya berdekatan di sekitar Keraton. Hindari hari Senin, karena beberapa museumnya tutup.',
    foto: 'museum/keraton',
    hari: [['kota/alun-alun-kidul', 'kota/tamansari', 'museum/keraton', 'museum/wahanarata', 'museum/sonobudoyo', 'museum/vredeburg']],
  },
  {
    judul: 'Hutan pinus dan bukit Mangunan',
    ket: 'Tempat-tempat di perbukitan Dlingo, dari selatan ke utara. Jalannya naik turun.',
    foto: 'alam/pinus-sari',
    hari: [['alam/kebun-buah-mangunan', 'alam/seribu-batu', 'alam/pinus-sari', 'alam/puncak-becici', 'alam/pinus-pengger']],
  },
  {
    judul: 'Borobudur dan sekitarnya',
    ket: 'Bukit Punthuk Setumbu, tiga candi, dan makan siang mangut beong. Pesan tiket naik candi lebih dulu.',
    foto: 'candi/borobudur',
    hari: [['alam/punthuk-setumbu', 'candi/borobudur', 'kuliner/mangut-beong-sehati', 'candi/pawon', 'candi/ngawen']],
  },
  {
    judul: 'Air terjun dan waduk Kulon Progo',
    ket: 'Kolam alami, gua, dan pemandangan dari bukit. Jalannya sempit dan curam, dengan turunan tajam di jalur Kenteng–Goa Kiskendo.',
    foto: 'alam/kembang-soka',
    hari: [['alam/kembang-soka', 'alam/sungai-mudal', 'alam/goa-kiskendo', 'alam/kalibiru', 'alam/waduk-sermo']],
  },
  {
    judul: 'Sehari bersama anak',
    ket: 'Satwa, pesawat, dan permainan sains. Tanyakan dulu jam buka Taman Pintar.',
    foto: 'rekreasi/gembira-loka',
    hari: [['rekreasi/gembira-loka', 'museum/dirgantara', 'rekreasi/taman-pintar']],
  },
  {
    judul: 'Dua hari di Jogja',
    ket: 'Hari pertama di sekitar Keraton, hari kedua ke Prambanan dan Ratu Boko. Jangan mulai hari Senin, karena Keraton tutup.',
    foto: 'candi/ratu-boko',
    hari: [
      ['kuliner/gudeg-yu-djum-wijilan', 'museum/keraton', 'kota/tamansari', 'museum/vredeburg'],
      ['candi/plaosan', 'candi/prambanan', 'candi/ratu-boko'],
    ],
  },
]

/** Contoh yang semua tempatnya masih ada, tidak sedang tutup, dan tidak punya peringatan. */
export const contohRencana = (peta: Map<string, Destinasi>) =>
  semuaContoh.filter((c) =>
    c.hari.flat().every((k) => {
      const d = peta.get(k)
      return d && !d.tutup && !d.peringatan
    }),
  )

/** Harga tiket semua tempat untuk satu orang, tanpa makan. `belum` adalah jumlah tempat yang harganya belum pasti atau tidak dihitung per orang. */
export function tiketContoh({ hari }: Contoh, peta: Map<string, Destinasi>) {
  const tiket = hari.flatMap((h) => tiketSehari(h.filter((k) => !k.startsWith('kuliner/')).map((k) => ({ kunci: k, retribusi: peta.get(k)!.retribusi }))))
  return { harga: hitungBiaya(tiket, 0, { ...biayaBawaan, orang: 1 }).tiket, belum: tiket.filter((t) => !t.harga).length }
}
