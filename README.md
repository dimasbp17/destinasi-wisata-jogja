# Destinasi Wisata Jogja

Saat ini berisi 79 pantai di Kulon Progo, Bantul, dan Gunungkidul, 11 candi, 38 wisata alam, 17 museum, 16 wisata kota dan budaya, 13 tempat rekreasi, 16 tempat makan, dan 13 tempat oleh-oleh, semuanya di Daerah Istimewa Yogyakarta (DIY). Kalau titik berangkat diisi, daftarnya diurutkan dari yang terdekat.
Dibuat dengan React, TypeScript, Tailwind CSS, dan Vite.

## Menjalankan

```
pnpm install
pnpm dev
```

Buka alamat yang tampil di terminal, biasanya http://localhost:5173.

## Membuat versi jadi

```
pnpm build
pnpm preview
```

Hasilnya ada di folder `dist` dan bisa diunggah ke hosting statis mana pun. Tiap halaman punya berkas HTML sendiri, misalnya `dist/pantai/drini/index.html`, supaya bisa ditemukan mesin pencari.

Sebelum diunggah, buat berkas `.env.production` berisi alamat webnya:

```
ALAMAT_WEB=https://contoh.com
```

Alamat ini dipakai untuk membuat `sitemap.xml`, `robots.txt`, alamat resmi tiap halaman, dan foto pratinjau saat tautannya dibagikan. Kalau webnya ada di subfolder, tulis lengkap dengan subfoldernya. Setelah web tayang, daftarkan `sitemap.xml` di Google Search Console.

## Tanpa internet

Setelah dibuka sekali, web tetap bisa dipakai tanpa internet: semua data tempat, rencana, dan foto yang pernah tampil. Peta, cuaca, dan jarak baru tetap butuh internet. Web juga bisa dipasang di layar utama HP lewat menu browser.

Ini hanya jalan di hasil build yang dibuka lewat HTTPS atau `localhost`, jadi cobalah dengan `pnpm preview`, bukan `pnpm dev`. Kalau `sw.js` diberi cache panjang di hosting, matikan supaya versi baru cepat sampai.

## Titik berangkat

Awalnya kosong, jadi daftarnya urut abjad tanpa jarak. Tekan "Cek jarak" di menu untuk mengisi koordinat atau memakai lokasi saat ini. Jarak, waktu, dan urutannya dihitung lewat server demo OSRM, jadi perlu internet. Titiknya disimpan di browser.

Peta di halaman detail dan di halaman daftar (tombol "Lihat di peta") memakai tile OpenStreetMap. Kalau tidak bisa dimuat, yang tampil peta sederhana.

## Mengubah data

- `src/data/pantai.json`: data tiap pantai
- `src/data/candi.json`: data tiap candi
- `src/data/alam.json`: data tiap wisata alam
- `src/data/museum.json`: data tiap museum
- `src/data/kota.json`: data tiap wisata kota dan budaya
- `src/data/rekreasi.json`: data tiap tempat rekreasi
- `src/data/kuliner.json`: data tiap tempat makan
- `src/data/oleh-oleh.json`: data tiap tempat oleh-oleh
- `src/data/umum.json`: isi halaman Panduan
- `public/foto`: foto, dengan versi kecil berakhiran `-kecil`

## Rencana perjalanan dan Firebase

Rencana tersimpan di browser. Kalau masuk dengan Google, daftar tempat, jadwal, dan pilihan biayanya disinkronkan lewat Firestore, begitu juga tanda sudah dikunjungi dan catatan pribadi. Titik berangkat tidak ikut dikirim. Akun dan isinya bisa dihapus pengguna sendiri lewat halaman Privasi.

Konfigurasi di `src/data/firebase.ts` memang publik. Datanya dilindungi aturan Firestore ini, yang dipasang lewat Firebase Console:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pengguna/{uid}/{dokumen=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Kalau web dipasang di alamat baru, tambahkan domainnya di Authentication, Settings, Authorized domains.
