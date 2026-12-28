# Destinasi Wisata Jogja

Saat ini berisi 39 pantai di Gunungkidul, 24 candi, 26 wisata alam, dan 18 museum di sekitar Jogja, diurutkan dari yang terdekat dari Rewulu Kulon, Godean.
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

Hasilnya ada di folder `dist` dan bisa diunggah ke hosting statis mana pun.

## Titik berangkat

Bawaannya Rewulu Kulon. Tekan "Ganti" di bawah menu untuk memakai koordinat lain atau lokasi saat ini. Jarak, waktu, dan urutannya dihitung ulang lewat server demo OSRM, jadi perlu internet. Titiknya disimpan di browser.

Peta di halaman detail memakai tile OpenStreetMap. Kalau tidak bisa dimuat, yang tampil peta sederhana.

## Mengubah data

- `src/data/pantai.json`: data tiap pantai
- `src/data/candi.json`: data tiap candi
- `src/data/alam.json`: data tiap wisata alam
- `src/data/museum.json`: data tiap museum
- `src/data/umum.json`: isi halaman Panduan
- `src/data/keluarga.ts`: isi halaman Untuk keluarga
- `public/foto`: foto, dengan versi kecil berakhiran `-kecil`
