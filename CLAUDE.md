# Destinasi Wisata Jogja

Web statis untuk umum berisi daftar wisata di Daerah Istimewa Yogyakarta (DIY). Jarak baru tampil dan daftarnya diurutkan dari yang terdekat setelah pengguna mengisi titik berangkat; sebelum itu urut abjad. Dipakai untuk merencanakan perjalanan dengan mobil, motor, atau angkutan umum. Teks web, nama variabel, komponen, dan komentar memakai bahasa Indonesia.

## Perintah

Pakai pnpm, bukan npm.

- `pnpm dev`: server pengembangan
- `pnpm typecheck`: cek tipe saja
- `pnpm build`: cek tipe lalu build ke `dist`
- `pnpm preview`: lihat hasil build

Belum ada tes otomatis atau linter. Setelah mengubah kode atau data, jalankan `pnpm build`, lalu cek halaman yang berubah di lebar HP (390px) dan desktop.

## Susunan

- `src/data/index.ts`: tipe `Destinasi`, penggabungan data, dan fungsi bantu. Ambil data lewat berkas ini, jangan impor JSON langsung dari komponen.
- `src/data/{pantai,candi,alam,museum,kota,rekreasi,kuliner,oleh-oleh}.json`: data tiap tempat. `umum.json` untuk halaman Panduan.
- `src/data/osrm.ts` dan `src/komponen/Berangkat.tsx`: titik berangkat pilihan pengguna. Di komponen, ambil data lewat `useBerangkat()`, bukan `perKategori` atau `semuaDestinasi`, supaya jarak dan urutannya ikut berubah. Tidak ada titik bawaan: selama `titik` bernilai `null`, `km` dan `menit` kosong dan jangan ditampilkan.
- `src/komponen/PetaJalan.tsx` (halaman detail) dan `PetaDaftar.tsx` (halaman daftar, lewat tombol "Lihat di peta" atau `?tampilan=peta`): peta Leaflet dengan tile OpenStreetMap dari `petaDasar.ts`. Atribusinya wajib tampil. `Peta.tsx` (SVG) hanya cadangan saat peta dimuat atau tile gagal. `PetaJalan` hanya menampilkan letak tempatnya kalau titik berangkat belum diisi.
- `src/data/rencana.ts`, `src/data/firebase.ts`, dan `src/komponen/Rencana.tsx`: rencana perjalanan. Tersimpan di `localStorage`, dan ikut ke Firestore (`pengguna/{uid}/rencana/utama`) kalau pengguna masuk dengan Google. Yang disimpan hanya kunci tempat seperti `pantai/drini` per hari, tanggal, jam berangkat, lama singgah, dan pilihan biaya, jadi mengganti `slug` akan menghilangkan tempat itu dari rencana lama. Titik berangkat jangan pernah ikut dikirim ke Firestore atau tautan. Impor `firebase.ts` hanya secara dinamis, karena ukurannya besar.
- `src/data/contohRencana.ts` dan `SorotanRencana.tsx` (Beranda dan halaman rencana yang kosong): contoh rencana. Tombolnya membuka tautan rencana, supaya rencana yang sudah ada tidak tertimpa. Contoh yang salah satu tempatnya tutup atau punya peringatan otomatis tidak tampil. Kalau menambah contoh, cocokkan urutannya dengan jam buka (berangkat 08.00, singgah 1 jam).
- `src/komponen/bagikan.ts`: membagikan tautan tempat dan rencana. Titik berangkat tidak boleh ikut.
- `src/data/kunjungan.ts`, `src/komponen/useSimpanKunjungan.ts`, dan `KunjunganSaya.tsx`: tanda sudah dikunjungi dan catatan pribadi, disimpan terpisah dari rencana (`pengguna/{uid}/kunjungan/utama`) dan digabung per tempat menurut `diubah`.
- `src/halaman/Privasi.tsx` dan `src/komponen/HapusData.tsx`: penjelasan data pengguna dan tombol hapus akun. Kalau menambah layanan luar, data yang disimpan, iklan, atau analitik, ubah juga halaman ini dan tanggal berlakunya. Data yang hilang dari server padahal tadinya ada berarti akunnya dihapus di perangkat lain, jadi yang di browser ikut dikosongkan, jangan dikirim ulang.
- `src/data/cuaca.ts`, `useCuaca.ts`, dan `PrakiraanCuaca.tsx`: prakiraan dari Open-Meteo (gratis untuk pemakaian nonkomersial, atribusinya wajib tampil). Yang dikirim hanya koordinat tempat wisata, jangan titik berangkat.
- `src/data/biaya.ts`: perkiraan biaya. Harga tiket dibaca dari teks `retribusi`, jadi tulis dengan pola yang sudah ada (`Rp15.000`, `Rp5–10 ribu`, `± Rp5.000`, `Mulai Rp15.000`, `Gratis`, `Belum pasti`; harga yang bukan per orang diberi satuan seperti `Rp20 ribu/bungkus` dan tidak ikut dihitung; isi kurung seperti `(min. 5 orang)` atau `(2019)` diabaikan). Harga oleh-oleh selalu diberi satuan. Harga BBM dan daftar `sekawasan` (satu tiket untuk beberapa tempat) juga di sana, dan perlu dicek ulang saat data diperbarui.
- `src/data/akses.ts` dan `halte.json`: akses motor, angkutan umum, dan saringan "Akses". Akses motor dianggap sama dengan `mobil`, kecuali yang tercatat di `khususMotor`. `halte.json` berisi halte Trans Jogja (paling jauh 1 km) dan stasiun KRL (paling jauh 2 km) dari OpenStreetMap, hanya untuk jalur yang masih aktif. Jadwal bus KSPN dan tarif perlu dicek ulang saat data diperbarui.
- `src/data/jam.ts`: jam buka yang bisa dihitung, untuk peringatan di rencana (`cekJam`) dan saringan "Buka hari ini" (`bukaHariIni`). Disalin tangan dari teks `jam` di JSON, jadi kalau teksnya diubah, ubah juga di sini. `aman` adalah jam yang disepakati semua sumber, `longgar` jam terluas kalau sumbernya berbeda. Tempat yang jamnya belum pasti jangan diberi `aman`. Libur nasional baru sampai 2027, jadi tambahkan tahun berikutnya setelah SKB-nya terbit.
- `src/pekerja/sw.js` (service worker), `src/pekerja/daftar.ts`, dan `StatusWeb.tsx`: web bisa dibuka tanpa sinyal dan dipasang di HP. Daftar berkasnya diisi `vite.config.ts` saat build, jadi hanya jalan di hasil build (`pnpm preview`), bukan `pnpm dev`. Yang disimpan hanya berkas web ini: inti sejak kunjungan pertama, foto yang pernah tampil paling banyak 300. Jangan menyimpan tile OpenStreetMap atau jawaban layanan luar. Versi baru dipakai setelah pengguna menekan "Muat ulang" atau menutup semua tabnya. Jarak rencana terakhir disimpan di `localStorage` (`simpanKaki`) dan ikut terhapus bersama titik berangkat.
- `src/data/musiman.ts`: info yang ada masa berlakunya. Di JSON, tulis `{sampai 2027-01-05: teks | pengganti}`; setelah lewat tanggal itu teksnya diganti atau hilang. Tandai tiap kalimatnya sendiri, dan pastikan kalimat di sebelahnya tetap jelas setelah itu. `{status: Merapi Siaga}` diberi tanggal kalau data sudah lebih dari dua minggu. Di komponen, pakai `selama()`. Jam musiman di `jam.ts` juga memakainya.
- `src/data/kalimat.ts` dan `src/komponen/TeksRapi.tsx`: memecah paragraf dari JSON menjadi poin, menebalkan harga dan jam, dan mengecilkan sumber dalam kurung. Dipakai `Keterangan.tsx` dan kabar di halaman detail. Kalimat pertama tampil sebagai jawaban utama, jadi tulis yang paling penting di depan, satu hal per kalimat.
- `padanan` di `src/halaman/Daftar.tsx`: kata pencarian yang disamakan dengan kata di data, misalnya "camping" dengan "berkemah". Contoh pencarian di `isi` harus selalu ada hasilnya.
- `src/halaman`: satu berkas per halaman. `Daftar` dan `Detail` dipakai bersama oleh semua kategori.
- `src/komponen`: bagian yang dipakai ulang.
- `src/index.css`: warna dan font (`@theme`), serta kelas dasar seperti `kotak`, `isian`, `tombol`, `lencana`, dan `tautan`.

Rute memakai `BrowserRouter`, dan `base: './'` supaya bisa diunggah ke hosting statis mana pun, termasuk di subfolder. Alamat berkas dan tautan lengkap dibuat dari `akar` (`src/data/akar.ts`), jadi untuk foto pakai `urlFoto()`. Tautan lama yang memakai `#/` dialihkan di `main.tsx`, jangan dihapus.

Saat build, `vite.config.ts` membuat satu `index.html` untuk tiap halaman dari `src/pracetak.tsx` (daftar halaman, judul, dan keterangannya), supaya terbaca mesin pencari. Karena itu komponen juga dijalankan di Node: `window`, `matchMedia`, dan `localStorage` hanya boleh dipakai di dalam efek, penangan klik, atau `try`. Leaflet dan Firebase hanya diimpor secara dinamis. `sitemap.xml`, canonical, dan foto pratinjau tautan hanya dibuat kalau `ALAMAT_WEB` diisi.

## Aturan data

- Hanya tempat di DIY: Kota Yogyakarta, Sleman, Bantul, Gunungkidul, dan Kulon Progo. Tempat di Magelang dan Klaten, termasuk Borobudur, sengaja dihapus atas permintaan pemilik.
- Tiap JSON urut abjad menurut `pendek`. Jarak dan rute tidak disimpan di JSON, tetapi dihitung lewat OSRM di browser.
- `pantai.json` memakai `kabupaten` (`Kulon Progo`, `Bantul`, atau `Gunungkidul`) dan `candi.json` memakai `corak`. Keduanya diubah menjadi `wilayah` dan `jenis` di `index.ts`. Pantai juga punya `kapanewon` untuk saringan kedua.
- `x` dan `y` adalah posisi di peta SVG: `x = (lon - 110.25) * 1000`, `y = (-7.755 - lat) * 1000`.
- Repo ini publik. Jangan menulis alamat rumah pemilik, titik berangkat pribadi, atau data pribadi lain di kode, data, maupun dokumen.
- `catatanRute` untuk hal tentang jalan yang berlaku dari mana pun berangkatnya, misalnya longsor atau tanjakan yang perlu dihindari.
- `mobil.level`: `bisa`, `hati`, `tidak`, atau `belum` (belum jelas).
- `tutup` untuk tempat yang sedang ditutup, `peringatan` untuk bahaya yang perlu dicek sebelum berangkat. Keduanya tampil merah di kartu dan halaman detail.

### Isi harus bisa dipercaya

- Jangan mengarang. Isi `null` atau "Belum pasti" kalau tidak ada sumbernya.
- Cantumkan sumber di `sumber`, dan sebut tahunnya di teks untuk harga, jam buka, dan kondisi jalan.
- Kalau sumber berbeda, tulis perbedaannya.
- Tidak menemukan kabar penutupan bukan berarti tempatnya pasti buka. Tulis "Belum ada kabar tutup, tetapi pastikan dulu sebelum berangkat."
- Tulis untuk pengunjung, bukan catatan riset. Pakai "belum pasti" atau "belum ada info", jangan "tidak ditemukan" atau "sumber lain". Istilah seperti TPR, JJLS, BPPTKG, palung, dan perwara diberi arti singkat.
- Kekurangan data bukan kekurangan tempat, jadi jangan ditulis di `kekurangan`.
- Rentang memakai tanda `–` (`08.00–17.00`, `Senin–Jumat`). Tips dan poin pendek tidak diakhiri titik.
- Data dikumpulkan 27–28 Desember 2026 dan tidak diperbarui otomatis. Status Merapi, longsor, dan aturan Nataru cepat basi, jadi cek ulang sebelum mengandalkannya. Peringatannya ada di JSON dan di objek `isi` dalam `Daftar.tsx`. Kalau data diperbarui, ubah `dicek` dan `teksDicek` di `musiman.ts`, serta tanggal di `Kaki.tsx` dan `Rencana.tsx`.

## Foto

- Tiap foto perlu dua berkas di `public/foto`: `<file>.webp` (sisi terpanjang 1280px) dan `<file>-kecil.webp` (640×480).
- Ambil dari Wikimedia Commons dengan lisensi bebas, lalu isi `pembuat`, `lisensi`, dan `url`. Tulis lisensinya persis seperti `CC BY-SA 4.0`, `CC0`, atau `Public domain`, karena tautannya dibuat oleh `urlLisensi()`. Pastikan fotonya memang tempat yang dimaksud.
- Khusus kuliner dan oleh-oleh, foto menu atau barangnya boleh dipakai kalau foto tempatnya tidak ada, dengan `contoh: true` supaya diberi label "Contoh menu" atau "Contoh produk".
- Kalau belum ada foto, biarkan `foto: []`. `TanpaFoto` akan menampilkan citra satelit dari `public/satelit/<kategori>-<slug>.webp`, atau ilustrasi kalau berkasnya tidak ada. Citranya dari WMS EOX, lapisan `s2cloudless` (Sentinel-2 2016, CC BY 4.0), 640×480 dengan lebar 3,5 km dan titik tempatnya tepat di tengah. Hapus berkasnya kalau tempat itu sudah punya foto.

## Tampilan

- Foto besar, tombol dan isian berbentuk pil, sudut membulat. Pakai warna dan kelas dasar dari `index.css`.
- `aksen` untuk tombol, pilihan aktif, dan jarak. `awas` hanya untuk bahaya dan penutupan, supaya tidak tertukar dengan tombol.
- Beranda, halaman daftar, rencana, dan tips pantai dibuka dengan `Sampul.tsx`, dan menunya menumpang di atas foto. Kalau menambah halaman seperti ini, daftarkan rutenya di `berfoto` dalam `App.tsx`.
- Halaman detail dibuka dengan `PembukaTempat.tsx`. Foto mendatar selebar minimal 1200px tampil selayar penuh; foto tegak, foto kecil, dan citra satelit hanya separuh layar di desktop. Foto sisanya muncul di sela tulisan.
- Di halaman daftar, `barisBesar()` menyelingi baris dua kartu besar (keduanya punya foto) dengan baris tiga kartu. Urutan daftarnya tidak berubah. Di HP, tempat tanpa foto tampil sebagai baris pendek.
- Teks putih di atas foto pembuka memakai kelas `tirai` dan `tirai-atas` dari `index.css`, supaya terbaca di foto seterang apa pun.
- Foto pembuka halaman rencana diambil dari tempat pertama yang punya foto mendatar selebar minimal 1200px (bukan foto contoh). Kalau tidak ada atau rencananya kosong, dipakai foto Paralayang Watugupit.
- Halaman tips pantai mengelompokkan bagiannya di `kelompok` (`Panduan.tsx`). Bahaya laut selalu paling atas.
- Beranda, daftar, detail, rencana, dan tips pantai bergaya majalah perjalanan: foto besar, judul besar rata kiri, dan susunan tiap bagian berbeda. Jangan menambah motif, tepi lancip, bidang biru tua bermotif, atau ornamen lain; pemilik sudah menolaknya.
- `IndeksKategori.tsx` memilih foto tiap kategori menurut `slug` dan urutan fotonya, jadi cek lagi kalau foto tempat itu diganti. Teks putih di atas foto harus tetap terbaca di HP (kontras 4,5:1, judul besar 3:1).
- Jangan menambah rating, ulasan, atau angka yang tidak ada sumbernya.
- Menu bawah (`Kaki.tsx`) dibuka dengan `Pemandangan.tsx`: siluet dari Merapi sampai Parangtritis yang bisa diklik. Tanahnya di `y = 170`, menyambung dengan latar `tinta` di bawahnya. Di Beranda langitnya foto Parangtritis dari bagian penutup, yang menjorok ke bawah lewat margin negatif.
- Untuk pilihan dropdown, pakai `komponen/Pilihan.tsx`, bukan `<select>` bawaan.
- Menu atas (`Kepala.tsx`): di bawah `lg` semuanya ada di balik tombol ikon, di desktop berjajar. Kalau isinya lebih dari `maksBerjajar`, sisanya otomatis masuk dropdown "Lainnya". Baris atasnya harus tetap muat di layar 360px. Halaman Panduan disebut "Tips pantai" karena isinya khusus pantai.
- Menu bersembunyi saat digulir turun dan muncul saat digulir naik (`Kepala.tsx`). Tingginya diatur `--tinggi-kepala` di `index.css`. Kartu samping yang menempel memakai kelas `lengket` supaya ikut naik saat menunya bersembunyi.
- Tautan kembali ke daftar memakai `daftarTerakhir()` dan `state: { pulihkan: true }`, supaya saringan dan posisi gulirnya tidak hilang.
- Jendela titik berangkat menambah satu entri riwayat supaya tombol kembali menutupnya. Buka lewat `bukaTitikBerangkat()`, jangan `showModal()` langsung.

## Menambah kategori

1. Buat `src/data/<kategori>.json`, lalu daftarkan di `src/data/index.ts` (`Kategori`, `perKategori`, `namaKategori`, `sebutan`, `semuaDestinasi`).
2. Tambahkan dua rute dan `berfoto` di `App.tsx`. Halaman baru di luar kategori juga didaftarkan di `halaman` dalam `src/pracetak.tsx`.
3. Lengkapi `Daftar.tsx` (`sampul`, `isi`), `TabKategori.tsx` (`tab`), `Ikon.tsx` (`bentuk`), `Kepala.tsx` (`menu`), `Kaki.tsx` (`kolom`), `Beranda.tsx` (`kategori`, `pilihan`), `IndeksKategori.tsx` (`isi`), `Peta.tsx` (`bidang`), dan `TanpaFoto.tsx` (`bentuk`).
4. Cari teks yang menyebut daftar kategori atau jumlah tempat, termasuk di `README.md` dan `src/pracetak.tsx`.

`pnpm build` akan menunjukkan sebagian besar yang terlewat, kecuali `tab`, `menu`, `kolom`, `kategori` di `Beranda.tsx`, `isi` di `IndeksKategori.tsx`, `berfoto` dan rute di `App.tsx`, serta teks.

## Keputusan pemilik

- PDF di `../Data Pantai Gunungkidul` terpisah dari web dan tidak ikut berubah saat JSON diubah.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->
