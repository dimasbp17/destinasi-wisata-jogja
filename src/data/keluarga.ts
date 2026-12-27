import type { Sumber } from './index'

export type Pilihan = {
  slug: string
  ringkas: string
  jalanKaki: string
  ombak: string
  teduh: string
  cocok: string[]
  perhatikan: string[]
}

export const pilihan: Pilihan[] = [
  {
    slug: 'drini',
    ringkas: 'Pilihan utama',
    jalanKaki: 'Sangat dekat',
    ombak: 'Tenang di sisi timur',
    teduh: 'Gazebo',
    cocok: [
      'Parkiran luas dan sangat dekat bibir pantai, jadi tidak perlu jalan jauh (GNFI, Maret 2026).',
      'Sisi timur seperti laguna: dangkal, arus minim, terlindung karang (tiga sumber 2026).',
      'Ada gazebo di bibir pantai, toilet, kamar bilas, musala, dan warung.',
    ],
    perhatikan: [
      'Pilih sisi timur, jangan sisi barat. Pada 17 Juni 2026 seorang ibu dan balitanya terseret di sisi barat dan berhasil diselamatkan.',
      'Satu situs wisata justru menyebut sisi barat yang tenang, jadi pastikan ke petugas pantai sebelum main air.',
      'Alur kapal rawan arus balik. Jangan ke pulau karang karena harus lewat jembatan dan tangga.',
      'Parkiran bisa penuh saat siang dan libur.',
    ],
  },
  {
    slug: 'ngandong',
    ringkas: 'Alternatif yang lebih tenang',
    jalanKaki: 'Hampir tidak ada (satu ulasan)',
    ombak: 'Sebagian tertahan tebing',
    teduh: 'Gazebo',
    cocok: [
      'Parkiran disebut tepat di tepi pantai dan pasirnya mudah untuk anak kecil (ulasan April 2024).',
      'Diapit dua tebing yang menahan sebagian ombak.',
      'Ada gazebo, toilet, kamar mandi, musala, dan warung.',
    ],
    perhatikan: [
      'Info parkirannya dari satu ulasan, jadi cek dulu di lokasi.',
      'Hindari alur keluar-masuk perahu; ombak bisa tiba-tiba membesar.',
    ],
  },
  {
    slug: 'sadranan',
    ringkas: 'Air relatif tenang',
    jalanKaki: 'Tidak jauh',
    ombak: 'Relatif tenang',
    teduh: 'Gazebo',
    cocok: [
      'Parkiran tidak jauh dari bibir pantai.',
      'Pasir landai dan ombak relatif tenang menurut beberapa sumber 2026.',
      'Ada gazebo, toilet, kamar bilas, dan rumah makan.',
    ],
    perhatikan: [
      'Jalan masuk agak sempit dan membingungkan (ulasan Mei 2026).',
      'Ada batu di bawah air dan dasar laut makin dalam ke tengah.',
    ],
  },
  {
    slug: 'watu-kodok',
    ringkas: 'Lebih sepi, untuk duduk santai',
    jalanKaki: 'Tidak jauh',
    ombak: 'Tidak aman untuk berenang',
    teduh: 'Saung',
    cocok: [
      'Jarak parkiran ke pantai tidak jauh dan disebut mudah untuk anak kecil serta lansia (Juni 2026).',
      'Ada saung untuk berteduh, toilet, dan warung.',
      'Tidak terlalu ramai.',
    ],
    perhatikan: [
      'Jalan masuk menurun dan cor betonnya tidak rata.',
      'Ada rambu tidak aman untuk berenang (2025). Cocok untuk duduk di saung, bukan main air.',
    ],
  },
  {
    slug: 'indrayanti',
    ringkas: 'Paling lengkap tempat makannya',
    jalanKaki: 'Belum terkonfirmasi',
    ombak: 'Rawan di sisi barat dan timur',
    teduh: 'Payung, gazebo, restoran',
    cocok: [
      'Banyak restoran dan kafe, toilet, kamar bilas, dan musala.',
      'Bibir pantai relatif landai, cocok untuk main pasir (Agustus 2026).',
      'Payung dan gazebo bisa disewa.',
    ],
    perhatikan: [
      'Ramai, dan parkir bisa terbatas. Jarak parkiran ke pasir belum terkonfirmasi.',
      'Sisi barat dan timur termasuk titik rawan arus balik.',
    ],
  },
]

export const hindari: [string, string[]][] = [
  ['Jalan kaki jauh', ['wohkudu', 'kesirat', 'ngrumput', 'nglambor', 'greweng', 'sedahan', 'srakung']],
  ['Banyak tangga atau turunan', ['wediombo', 'jogan', 'watu-lumbung', 'lolang']],
  ['Jalan mobil sempit atau berbatu', ['pok-tunggal', 'seruni', 'ngitun', 'jungwok', 'watu-lawang']],
  ['Harus naik jeep atau ojek', ['timang']],
  ['Ombak besar atau tidak aman', ['sundak', 'somandeng', 'ngobaran', 'sadeng']],
  ['Akses belum jelas', ['sanglen', 'porok']],
]

/** Masih mungkin didatangi, tetapi kalah cocok dibanding lima pilihan di atas. */
export const kurangPas: [string, string][] = [
  ['baron', 'Fasilitas lengkap dan ada area bermain anak, tetapi ombak dan arusnya bisa sangat kuat.'],
  ['kukup', 'Di peta, parkirannya sekitar 280 m dari pasir. Ada bulu babi, dan jalurnya bisa licin saat hujan.'],
  ['sepanjang', 'Pasirnya luas dan ada gazebo, tetapi letak parkiran setelah penataan belum jelas.'],
  ['krakal', 'Parkirannya dekat, tetapi hanya muat sekitar 20–25 mobil dan karangnya tajam.'],
  ['ngrenehan', 'Teluknya disebut tenang dan parkirannya dekat di peta, tetapi jalannya kecil dan berkelok.'],
  ['nguyahan', 'Parkirannya dekat di peta, tetapi datanya lama dan pantai sebelahnya berombak besar.'],
  ['siung', 'Parkirannya dekat, tetapi lebih jauh (80,8 km) dan jalannya menanjak serta berkelok tajam.'],
  ['gesing', 'Paling dekat dari rumah, tetapi kini menjadi pelabuhan ikan.'],
  ['sarangan', 'Ulasan Februari 2026 menyebut ombaknya besar. Jarak parkirannya belum ada data.'],
  ['buluk', 'Jalannya punya tanjakan curam, dan jarak parkirannya belum ada data.'],
]

export const biaya: [string, string][] = [
  [
    'Retribusi',
    '5 dewasa × Rp15.000 = Rp75.000. Ketentuan untuk anak 1 tahun tidak ditemukan; tanyakan di pos. Bayar dengan QRIS atau e-money.',
  ],
  [
    'Parkir mobil',
    'Sekitar Rp5.000 di Drini (Desember 2026), Rp10.000 di Ngandong (2024) dan Sadranan (Mei 2026), Rp15.000 di Indrayanti (Agustus 2026).',
  ],
  [
    'Gazebo dan tikar',
    'Gazebo sekitar Rp20.000–50.000; di Drini satu sumber menghitungnya per jam. Tikar Rp10.000–30.000. Tanyakan harga sewa dan makanan sebelum duduk.',
  ],
]

export const rencana: [string, string][] = [
  ['06.00', 'Berangkat dari Rewulu Kulon lewat Imogiri Barat, Siluk, dan Panggang. Bawa sarapan.'],
  [
    'Di jalan',
    'Berhenti sekali atau dua kali untuk mengganti popok dan supaya yang kakinya bengkak bisa berdiri sebentar. Jalurnya berkelok dan menanjak.',
  ],
  [
    '± 07.45',
    'Sampai di Drini. Turunkan bayi dan yang susah jalan sedekat mungkin dengan sisi timur, baru parkir. Sewa gazebo.',
  ],
  ['± 10.30', 'Makan, bilas, lalu pulang sebelum terik dan sebelum arus wisatawan memuncak.'],
]

export const tipsBayi = [
  'Main di pasir atau genangan dangkal saja, selalu dipegang orang dewasa. Tunjuk satu orang yang khusus menjaga.',
  'Tetap di tempat teduh; pakai topi dan baju lengan panjang.',
  'Bawa popok, baju ganti, air bersih untuk bilas, minum, dan makanan sendiri.',
  'Pakai car seat. Gendongan lebih praktis daripada stroller di pasir.',
  'Jauhkan dari ubur-ubur, bulu babi, dan karang tajam.',
]

export const tipsKaki = [
  'Duduk di kursi yang paling lega dan gerakkan pergelangan kaki selama perjalanan.',
  'Bawa kursi lipat dan bantal supaya kaki bisa diganjal lebih tinggi di gazebo.',
  'Pakai sandal longgar yang tidak licin; hindari karang dan tangga.',
  'Jangan merendam kaki di laut kalau ada luka.',
]

export const sumberKeluarga: Sumber[] = [
  {
    judul: 'Pantai Drini (GNFI)',
    url: 'https://www.goodnewsfromindonesia.id/2026/03/18/pantai-drini-gunungkidul-menjelajahi-pulau-karang-dan-jejak-bengawan-solo-purba',
    tahun: 2026,
  },
  {
    judul: 'Pantai Gunungkidul: Populer atau Hidden Gem? (Keliling Jogja, blog agen tur)',
    url: 'https://kelilingjogja.com/blog/pantai-gunungkidul-populer-atau-hidden-gem',
    tahun: 2026,
  },
  {
    judul: 'Pantai Drini (Jogja Destinasi)',
    url: 'https://jogjadestinasi.com/wisata-gunung-kidul/pantai-drini/',
    tahun: 2026,
  },
  {
    judul: 'Pesona Dua Karakter Pantai Drini (Diantin)',
    url: 'https://diantin.com/pantai-drini-gunungkidul-pesona-dua-karakter-pantai/',
    tahun: 2026,
  },
  {
    judul: 'Rekomendasi Pantai Ramah Anak (Warta Kini)',
    url: 'https://wartakini.co.id/detail/948694/rekomendasi-pantai-ramah-anak-terbaik-di-gunungkidul-yogyakarta',
    tahun: 2026,
  },
  {
    judul: 'Road Trip Pantai untuk Keluarga Muda (Homestay di Jogja, blog penginapan)',
    url: 'https://www.homestaydijogja.id/blog/panduan-road-trip-keliling-pantai-gunungkidul-pas-musim-kemarau-buat-keluarga-muda-seru-dan-bebas-rewel',
    tahun: 2026,
  },
  {
    judul: 'Bahaya Rip Current saat Nataru (Harian Jogja)',
    url: 'https://jogjapolitan.harianjogja.com/r-1283635/libur-nataru-pengunjung-pantai-gunungkidul-diminta-waspadai-bahaya-rip-current',
    tahun: 2026,
  },
]
