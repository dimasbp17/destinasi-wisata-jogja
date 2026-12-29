import { selama } from './musiman'
import type { Destinasi } from './index'
import { kunci } from './osrm'

/**
 * Jam buka yang bisa dihitung, disalin dari teks `jam` di JSON. Kalau teksnya diubah, ubah juga di sini.
 *
 * Penulisan: `sen-jum 09.00-17.00; sab,min 08.00-17.00`. Tanpa nama hari berarti setiap hari, hari yang tidak
 * disebut berarti tutup, `+` memisahkan dua sesi, dan jam tutup yang lebih kecil dari jam buka berarti lewat tengah malam.
 */
type Jam = {
  /** Jam yang disepakati semua sumber. Kosong kalau belum ada yang bisa dipegang. */
  aman?: string
  /** Jam paling longgar dari sumber yang berbeda. Kosong kalau sama dengan `aman`. */
  longgar?: string
  /** Batas masuk atau tiket terakhir. */
  masuk?: string
  /** Saat tanggal merah: tutup, belum pasti, atau memakai jam hari Minggu. Kosong kalau sumbernya tidak menyebut. */
  libur?: 'tutup' | 'ragu' | 'minggu'
}

const selalu = '00.00-24.00'

const daftarJam: Record<string, Jam> = {
  'candi/banyunibo': { aman: '07.00-17.00', longgar: '06.00-18.00' },
  'candi/barong': { aman: '08.00-17.00', longgar: '08.00-18.00' },
  'candi/gebang': { aman: '08.00-17.00', longgar: '07.00-17.30' },
  'candi/ijo': { aman: '08.00-17.00', longgar: '06.00-17.30' },
  'candi/kedulan': { aman: '06.00-17.00' },
  'candi/kimpulan': { aman: 'sen-jum 08.00-16.00', longgar: '08.00-16.00' },
  'candi/prambanan': { aman: '06.30-17.00', longgar: '06.30-17.30' },
  'candi/ratu-boko': { aman: '07.00-17.00', longgar: selama('2027-01-02', '07.00-17.15', '07.00-17.00') },
  'candi/sambisari': { aman: 'sel-jum 08.00-16.00; sab,min 08.00-17.00', longgar: '07.00-17.00' },
  'candi/sari': { aman: '09.00-17.00' },

  'museum/affandi': { aman: 'sen-sab 09.00-16.00', longgar: '09.00-16.00' },
  'museum/biologi-ugm': {
    aman: 'sen-kam 08.00-16.00; jum 08.00-15.00',
    longgar: 'sen-kam 07.30-16.00; jum 07.30-15.00; sab,min 08.00-14.00',
    libur: 'tutup',
  },
  'museum/dirgantara': { aman: '08.30-15.00', longgar: '08.30-16.00' },
  'museum/gunungapi-merapi': { aman: 'sel-kam,sab,min 08.00-15.00; jum 08.00-14.30', longgar: 'sel-kam,sab,min 08.00-15.30; jum 08.00-15.00' },
  'museum/keraton': { aman: 'sel-kam,sab,min 08.30-14.00; jum 08.30-13.00', longgar: 'sel-min 08.30-15.00', masuk: '14.30' },
  'museum/monjali': { aman: 'sel-min 08.00-16.00', libur: 'minggu' },
  'museum/batik': { aman: 'sen-sab 09.00-15.00', longgar: '09.00-16.00', libur: 'ragu' },
  'museum/diponegoro': { aman: 'sen-kam 09.00-14.00; jum 09.00-13.00', longgar: 'sen-jum 08.00-15.00; sab 08.00-13.00', libur: 'ragu' },
  'museum/pleret': { aman: 'sen-kam 08.00-15.00; jum-min 08.00-14.00', longgar: 'sab-kam 08.00-16.00; jum 08.00-14.30', libur: 'tutup' },
  'museum/sandi': {
    aman: 'sel-kam 09.00-16.00; jum 09.00-16.30; sab,min 09.00-15.00',
    longgar: 'sen 08.00-16.00; sel-kam 08.00-18.00; jum 08.00-21.00; sab,min 09.00-15.00',
    libur: 'tutup',
  },
  'museum/soeharto': { aman: 'sel-sab 08.30-15.00', longgar: 'sen-sab 08.00-16.00; min 08.30-15.00', libur: 'ragu' },
  'museum/sisa-hartaku': { aman: '08.00-16.00', longgar: '06.00-18.00' },
  'museum/sonobudoyo': { aman: 'sel-min 08.00-21.00', masuk: '20.00', libur: 'ragu' },
  'museum/ullen-sentalu': { aman: 'sel-min 08.30-16.00', longgar: 'sel-min 08.30-16.30', masuk: '15.15' },
  'museum/vredeburg': { aman: 'sel-kam 08.00-20.00; jum-min 08.00-21.00', longgar: 'sen-kam 08.00-20.00; jum-min 08.00-21.00' },
  'museum/wahanarata': { aman: 'sel-min 09.00-15.00', longgar: 'sel-min 08.00-15.00' },
  'museum/wayang-kekayon': { aman: 'sen-jum 09.30-14.00; sab 09.30-12.00', longgar: 'sen-jum 08.30-14.00; sab 08.30-12.00', libur: 'tutup' },

  'museum/dewantara-kirti-griya': {
    aman: 'sen-kam,sab 08.00-13.00; jum 08.00-11.00',
    longgar: 'sen-kam 08.00-14.00; jum 08.00-11.00; sab 08.00-13.00',
    libur: 'tutup',
  },
  // Jamnya mengikuti pameran, jadi hanya pasti selama Pipilaka Calling.
  'museum/jogja-national-museum': {
    aman: selama('2027-01-31', '10.00-22.00') || undefined,
    longgar: selama('2027-01-31', '10.00-22.00', '09.00-22.00'),
    masuk: selama('2027-01-31', '21.15') || undefined,
    libur: 'ragu',
  },
  'museum/sasmitaloka-sudirman': { aman: 'sel-jum 08.00-15.00', longgar: 'sen-jum 08.00-17.00; sab,min 08.00-15.00', libur: 'tutup' },
  'museum/tani-jawa': { aman: 'sen-sab 08.00-14.30', longgar: '08.00-15.00', libur: 'tutup' },

  'kota/alun-alun-kidul': { aman: selalu },
  'kota/pasar-beringharjo': { aman: '06.00-17.00', longgar: '06.00-21.00' },
  'kota/gereja-ganjuran': { aman: selalu },
  'kota/kasongan': { aman: '09.00-21.00' },
  'kota/kotagede': { aman: selalu },
  'kota/krebet': { aman: '08.00-17.00', libur: 'tutup' },
  'kota/makam-imogiri': { aman: 'sen,min 10.00-13.00; jum 13.00-16.00' },
  // Bagian dalam makam hanya buka pada jam `aman`. Halaman luarnya disebut terbuka 24 jam.
  'kota/makam-kotagede': { aman: 'sen,kam 10.00-13.00; jum 13.00-16.00', longgar: selalu },
  'kota/malioboro': { aman: selalu },
  'kota/puro-pakualaman': { aman: 'sab-kam 08.00-13.00; jum 08.00-11.00' },
  'kota/panggung-krapyak': { aman: selalu },
  'kota/tamansari': { aman: '09.00-15.00' },
  'kota/titik-nol': { aman: selalu },
  'kota/brayut': { aman: 'sen-jum 08.00-17.00', longgar: '08.00-21.00' },
  'kota/goa-maria-tritis': { aman: '08.00-16.00', longgar: selalu },
  'kota/ketandan': { aman: selalu },
  'kota/kotabaru': { aman: selalu },
  'kota/masjid-jogokariyan': { aman: selalu },
  'kota/masjid-plosokuning': { aman: selalu },
  'kota/pasar-ngasem': { aman: '06.00-14.00', longgar: '05.00-17.00' },
  'kota/prawirotaman': { aman: selalu },
  'kota/pulesari': { aman: '07.30-17.30', longgar: 'sen-jum 07.00-18.00; sab,min 00.00-24.00' },
  'kota/sendangsono': { aman: '09.00-16.00', longgar: selalu },
  'kota/situs-warungboto': { aman: 'sen-jum 08.00-16.00; sab 08.00-12.30', longgar: '07.00-17.00', libur: 'ragu' },
  'kota/tembi': { aman: 'sen-jum 09.00-16.00', longgar: '08.00-16.00' },
  'kota/tugu-jogja': { aman: selalu },

  'rekreasi/bhumi-merapi': { aman: '09.00-17.00' },
  'rekreasi/bukit-bintang': { aman: selalu },
  'rekreasi/gembira-loka': { aman: '08.00-16.00' },
  'rekreasi/heha-ocean-view': { aman: '10.00-18.00', longgar: 'sen-jum 09.00-21.00; sab,min 08.00-21.00', libur: 'minggu' },
  'rekreasi/heha-sky-view': { aman: '10.00-21.00', longgar: 'sen-jum 10.00-21.00; sab,min 08.00-21.00', libur: 'minggu' },
  'rekreasi/kids-fun': { aman: 'sen-jum 10.00-17.00; sab,min 09.00-17.00', longgar: selama('2027-01-03', '08.00-18.00', '08.00-17.00'), libur: 'minggu' },
  'rekreasi/lost-world-castle': { aman: '08.00-17.00', longgar: '07.00-18.00' },
  'rekreasi/obelix-hills': { aman: 'sen-jum 10.00-19.00; sab,min 07.00-19.00', longgar: 'sen-jum 10.00-22.00; sab,min 07.00-22.00', libur: 'minggu' },
  'rekreasi/obelix-sea-view': { aman: 'sen-kam 09.00-21.00; jum-min 08.00-22.00', libur: 'minggu' },
  'rekreasi/sindu-kusuma-edupark': { aman: 'sel-min 08.30-17.00', libur: 'minggu' },
  'rekreasi/suraloka-zoo': { aman: '09.00-17.00', masuk: '16.30' },
  'rekreasi/taman-pintar': { longgar: '08.30-16.00' },
  'rekreasi/jogja-bay': { aman: '09.00-15.00', longgar: '09.00-16.00', masuk: '15.00' },

  'alam/blue-lagoon': { aman: '07.00-17.00', longgar: '06.00-17.00' },
  'alam/bukit-panguk': { aman: '05.00-18.00', longgar: selalu },
  'alam/curug-sidoharjo': { aman: selalu },
  'alam/embung-batara-sriten': { aman: 'sab-kam 05.00-18.00', longgar: '04.30-18.00' },
  'alam/goa-cerme': { aman: '07.00-18.00' },
  'alam/goa-jomblang': { aman: '08.00-14.00', masuk: '09.30' },
  'alam/goa-kiskendo': { aman: '09.00-17.00' },
  'alam/goa-ngingrong': { aman: '07.00-17.00' },
  'alam/goa-pindul': { aman: '06.30-17.00' },
  'alam/goa-selarong': { aman: '08.00-16.00' },
  'alam/watu-purbo': { aman: '07.00-17.00', longgar: '06.00-18.00' },
  // Salah satu sumber hanya menulis "dari subuh sampai magrib".
  'alam/gunung-ireng': { aman: '05.00-17.30', longgar: selalu },
  'alam/jurang-tembelan': { aman: '05.30-17.30', longgar: selalu },
  'alam/kaliadem': { aman: '06.00-17.00', longgar: selalu },
  'alam/kalibiru': { aman: '09.00-16.00', longgar: '08.00-16.00' },
  'alam/kalisuci': { aman: '09.00-16.00', longgar: '08.00-16.00' },
  'alam/kaliurang': { aman: '08.00-16.00', longgar: '07.00-18.00' },
  'alam/kebun-buah-mangunan': { aman: '05.00-10.00+14.00-18.00', longgar: 'sen-jum 04.30-18.00; sab,min 05.00-18.00', libur: 'minggu' },
  'alam/kebun-teh-nglinggo': { aman: '07.00-18.00', longgar: selalu },
  'alam/kedung-pedut': { aman: '08.00-16.00' },
  'alam/kembang-soka': { aman: '08.00-16.00' },
  'alam/klangon': { aman: '06.00-16.00' },
  'alam/ledok-sambi': { aman: '09.00-17.00', longgar: '08.00-17.00' },
  'alam/nawang-jagad': { aman: 'sel-min 08.00-16.00' },
  'alam/nglanggeran': { aman: '08.00-18.00', longgar: selalu },
  'alam/paralayang-watugupit': { aman: '09.00-19.00', longgar: '08.00-20.00' },
  'alam/pinus-pengger': { aman: '08.00-21.00', longgar: '06.00-21.00' },
  'alam/pinus-sari': { aman: '06.00-17.30', longgar: '06.00-18.00' },
  'alam/plunyon-kalikuning': { aman: 'sel-min 08.00-15.00', longgar: '07.00-16.00' },
  'alam/puncak-becici': { aman: '07.30-22.00', longgar: '07.00-22.00' },
  'alam/puncak-suroloyo': { aman: selalu },
  'alam/seribu-batu': { aman: '06.00-18.00', longgar: '06.00-21.00' },
  'alam/sri-gethuk': { aman: '08.00-16.00' },
  'alam/sungai-mudal': { aman: '08.30-15.15', longgar: '08.00-16.00' },
  'alam/tebing-breksi': { aman: '08.00-21.00', longgar: '08.00-23.00' },

  'kuliner/bakmi-kadin': { aman: '17.00-23.00', longgar: '11.00-24.00' },
  'kuliner/bakmi-mbah-mo': { aman: '17.00-23.00' },
  'kuliner/geblek-pari': { aman: '08.00-20.00', longgar: '07.00-20.00' },
  'kuliner/gudeg-mercon-bu-tinah': { aman: '21.30-01.00', longgar: '19.00-01.00' },
  // Buka sampai habis, jadi jam tutupnya hanya batas hitungan.
  'kuliner/gudeg-pawon': { longgar: '17.30-24.00' },
  'kuliner/jadah-tempe-mbah-carik': { aman: '06.00-18.00' },
  'kuliner/kopi-joss-lik-man': { aman: '16.00-23.00', longgar: '15.00-01.00' },
  'kuliner/kopi-klotok': { aman: '07.00-21.30', longgar: '07.00-22.00' },
  'kuliner/mangut-lele-mbah-marto': { aman: '10.30-16.30' },
  'kuliner/ayam-goreng-mbah-cemplung': { aman: 'sen,sel 08.00-17.00; rab-min 08.00-17.30', longgar: '08.00-19.00' },
  'kuliner/pari-gogo': { aman: '08.00-16.00' },
  'kuliner/sate-klathak-pak-bari': { aman: '18.30-24.00', longgar: '18.00-01.00' },
  'kuliner/sate-klathak-pak-pong': { aman: '09.00-23.00' },
  // Sering habis sekitar tengah hari.
  'kuliner/soto-kadipiro': { aman: '07.30-12.00', longgar: '07.30-14.00' },
  'kuliner/gudeg-yu-djum-wijilan': { aman: 'min-jum 06.30-21.00', longgar: '06.00-22.00' },

  'oleh-oleh/bakpia-kukus-tugu': { aman: '06.00-22.00' },
  'oleh-oleh/bakpia-kurnia-sari': { aman: '08.00-15.45', longgar: '08.00-20.45' },
  'oleh-oleh/bakpia-pathok-25': { aman: '06.00-23.30' },
  'oleh-oleh/cokelat-monggo': { aman: 'sen-kam 09.00-17.00; jum-min 09.00-18.00' },
  'oleh-oleh/dagadu': { aman: '08.00-22.00' },
  'oleh-oleh/gathot-thiwul-yu-tum': { aman: '06.00-20.00' },
  'oleh-oleh/geplak-mbok-tumpuk': { aman: '08.00-20.00' },
  'oleh-oleh/hamzah-batik': { aman: '07.00-24.00', longgar: selalu },
  'oleh-oleh/batik-giriloyo': { longgar: '08.00-21.00' },
  'oleh-oleh/kondang-gangsar': { aman: '08.00-22.00' },
  'oleh-oleh/krisna': { aman: '09.00-20.00' },
  'oleh-oleh/teras-malioboro': { aman: '07.00-22.00', longgar: '06.00-23.00' },

  'pantai/baros': { longgar: selalu },
  'pantai/bugel': { aman: '08.00-17.00', longgar: selalu },
  'pantai/cangkring': { aman: '06.00-18.00', longgar: selalu },
  'pantai/indrayanti': { aman: '07.00-18.00' },
  'pantai/kuwaru': { longgar: '05.00-18.00' },
  'pantai/ngobaran': { aman: '06.00-18.00' },
  'pantai/ngrenehan': { aman: '06.00-17.00', longgar: selalu },
  'pantai/nguluran': { aman: 'sen-jum 09.00-17.00; sab,min 08.00-17.00' },
  'pantai/pandan-payung': { longgar: '09.00-17.00' },
  'pantai/pasir-kadilangu': { aman: '08.00-17.00', longgar: '06.00-18.00' },
  'pantai/srakung': { longgar: selalu },
  'pantai/timang': { aman: 'sab-kam 08.00-17.00', longgar: '06.00-17.00' },
  'pantai/watu-lumbung': { aman: '06.00-19.00', longgar: selalu },
  'pantai/widuri': { aman: '06.00-19.00', longgar: selalu },
}

/** Pantai yang semua sumbernya menulis 24 jam atau tanpa jam khusus. */
const pantaiSelalu =
  'baron baru bidara buluk butuh cemoro-sewu congot dawud depok drini gesing glagah goa-cemara jogan jugala jungwok kayu-arum kesirat krakal krokoh kukup mesra mlarangan-asri ngandong ngedan ngitun nglambor ngrawah ngrumput pandansari parangendog pok-tunggal pringjono sadeng sadranan sedahan sepanjang seruni siung slili torohudan trenggole trisik watu-bolong watu-lawang watunene wediombo widodaren wohkudu'
for (const slug of pantaiSelalu.split(' ')) daftarJam[`pantai/${slug}`] = { aman: selalu }

/** Libur nasional menurut SKB 3 Menteri (setneg.go.id, 15 September 2026). Cuti bersama tidak termasuk. Tambahkan tahun berikutnya setelah terbit. */
const liburNasional: Record<string, string> = {
  '2027-01-01': 'Tahun Baru',
  '2027-01-05': 'Isra Mikraj',
  '2027-02-06': 'Imlek',
  '2027-03-08': 'Nyepi',
  '2027-03-10': 'Idulfitri',
  '2027-03-11': 'Idulfitri',
  '2027-03-26': 'Wafat Yesus Kristus',
  '2027-03-28': 'Paskah',
  '2027-05-01': 'Hari Buruh',
  '2027-05-06': 'Kenaikan Yesus Kristus',
  '2027-05-17': 'Iduladha',
  '2027-05-20': 'Waisak',
  '2027-06-01': 'Hari Lahir Pancasila',
  '2027-06-06': 'Tahun Baru Islam',
  '2027-08-15': 'Maulid Nabi',
  '2027-08-17': 'Hari Kemerdekaan',
  '2027-12-25': 'Natal',
  '2027-12-26': 'Isra Mikraj',
}

type Rentang = [buka: number, tutup: number]
const singkatanHari = ['min', 'sen', 'sel', 'rab', 'kam', 'jum', 'sab']
const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const sehari = 1440

const keMenit = (jam: string) => {
  const [j, m] = jam.split('.').map(Number)
  return j * 60 + m
}
const keJam = (menit: number) => {
  const m = menit === sehari ? menit : menit % sehari
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`
}

/** Jam buka per hari, dimulai dari Minggu. */
function baca(teks: string): Rentang[][] {
  const minggu: Rentang[][] = singkatanHari.map(() => [])
  for (const bagian of teks.split('; ')) {
    const [jam, hari = 'min-sab'] = bagian.split(' ').reverse()
    const rentang = jam.split('+').map((r): Rentang => {
      const [buka, tutup] = r.split('-').map(keMenit)
      return [buka, tutup > buka ? tutup : tutup + sehari]
    })
    for (const h of hari.split(',')) {
      const [awal, akhir = awal] = h.split('-').map((s) => singkatanHari.indexOf(s))
      for (let i = awal; ; i = (i + 1) % 7) {
        minggu[i] = rentang
        if (i === akhir) break
      }
    }
  }
  return minggu
}

const geserHari = (tanggal: string, n: number) => new Date(Date.parse(tanggal) + n * 86400000).toISOString().slice(0, 10)
const hariKe = (tanggal: string) => new Date(tanggal).getUTCDay()

/** Jam buka pada satu tanggal. Pada tanggal merah yang belum pasti, hanya jam longgarnya yang berlaku. */
function padaTanggal(j: Jam, jenis: 'aman' | 'longgar', tanggal: string): Rentang[] {
  const teks = jenis === 'aman' ? j.aman : (j.longgar ?? j.aman)
  if (!teks) return []
  const merah = !!liburNasional[tanggal]
  if (merah && (j.libur === 'tutup' || (j.libur === 'ragu' && jenis === 'aman'))) return []
  return baca(teks)[merah && j.libur === 'minggu' ? 0 : hariKe(tanggal)]
}

/** Jam buka di sekitar `tanggal`, dihitung dari tengah malamnya. Yang bersambung lewat tengah malam disatukan. */
function sekitar(j: Jam, jenis: 'aman' | 'longgar', tanggal: string): Rentang[] {
  const hasil: Rentang[] = []
  for (const n of [-1, 0, 1])
    for (const [buka, tutup] of padaTanggal(j, jenis, geserHari(tanggal, n))) {
      const akhir = hasil.at(-1)
      if (akhir && buka + n * sehari <= akhir[1]) akhir[1] = Math.max(akhir[1], tutup + n * sehari)
      else hasil.push([buka + n * sehari, tutup + n * sehari])
    }
  return hasil
}

/** Alasan kunjungan tidak muat di jam bukanya, untuk dipakai di tengah kalimat. `undefined` kalau muat. */
function halangan(j: Jam, jenis: 'aman' | 'longgar', tanggal: string, tiba: number, pergi: number) {
  const semua = sekitar(j, jenis, tanggal)
  const kini = semua.find(([buka, tutup]) => buka <= tiba && tiba < tutup)
  if (kini) {
    if (j.masuk && tiba > keMenit(j.masuk)) return `masuk terakhir ${j.masuk}`
    return pergi > kini[1] ? `tutup ${keJam(kini[1])}` : undefined
  }
  const hariItu = semua.filter(([buka]) => buka >= 0 && buka < sehari)
  if (!hariItu.length) {
    const libur = j.libur && j.libur !== 'minggu' && liburNasional[tanggal]
    return libur ? `tutup saat tanggal merah (${libur})` : `tutup hari ${namaHari[hariKe(tanggal)]}`
  }
  const nanti = hariItu.find(([buka]) => buka > tiba)
  if (!nanti) return `tutup ${keJam(hariItu.at(-1)![1])}`
  return nanti === hariItu[0] ? `baru buka ${keJam(nanti[0])}` : `buka lagi ${keJam(nanti[0])}`
}

const bulat = (menit: number) => Math.round(menit / 5) * 5

/**
 * Mencocokkan kunjungan dengan jam buka. `tiba` dan `pergi` berupa menit sejak tengah malam `tanggal`.
 * `tegas` berarti tidak ada sumber yang menulis buka pada jam itu.
 */
export function cekJam(d: Destinasi, tanggal: string, tiba: number, pergi: number): { tegas: boolean; teks: string } | undefined {
  const j = daftarJam[kunci(d)]
  if (!j || !tanggal) return
  const lewat = Math.floor(bulat(tiba) / sehari)
  const waktu = [geserHari(tanggal, lewat), bulat(tiba) - lewat * sehari, bulat(pergi) - lewat * sehari] as const

  const pasti = halangan(j, 'longgar', ...waktu)
  if (pasti && j.aman) return { tegas: true, teks: `Tidak cocok dengan jam bukanya: ${pasti}.` }
  if (!j.aman) return { tegas: false, teks: 'Jam bukanya belum pasti, jadi tanyakan dulu.' }
  if (j.libur === 'ragu' && liburNasional[waktu[0]]) return { tegas: false, teks: `Belum pasti buka saat tanggal merah (${liburNasional[waktu[0]]}).` }
  const ragu = halangan(j, 'aman', ...waktu)
  return ragu ? { tegas: false, teks: `Sumber berbeda: ada yang menulis ${ragu}.` } : undefined
}

/** Tanggal dan menit sekarang di Jogja, dari zona waktu mana pun dibuka. */
export function sekarangWib() {
  const [tanggal, jam] = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).split(' ')
  return { tanggal, menit: keMenit(jam.slice(0, 5).replace(':', '.')) }
}

/** Jam buka yang masih tersisa hari ini, seperti "08.00–16.00". Kosong kalau tutup, sudah lewat, atau belum pasti. */
export function bukaHariIni(d: Destinasi, { tanggal, menit } = sekarangWib()): string | undefined {
  const j = daftarJam[kunci(d)]
  if (!j || d.tutup) return
  const sisa = sekitar(j, 'aman', tanggal).filter(([buka, tutup]) => buka < sehari && tutup > menit)
  if (!sisa.length || (j.masuk && menit > keMenit(j.masuk))) return
  if (sisa[0][0] <= 0 && sisa[0][1] >= sehari) return '24 jam'
  // Lewat tengah malam, sisa jam semalam bisa sama dengan jam nanti malam.
  return [...new Set(sisa.map(([buka, tutup]) => `${keJam((buka + sehari) % sehari)}–${keJam(tutup)}`))].join(' dan ')
}

/** Ada jam buka yang bisa dipegang. */
export const jamPasti = (d: Destinasi) => !!daftarJam[kunci(d)]?.aman
