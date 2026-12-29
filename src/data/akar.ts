/**
 * Alamat dasar web, diakhiri `/`. Dibaca dari letak berkas JS-nya (`<akar>/assets/`), supaya web tetap jalan di subfolder mana pun.
 * Saat pracetak diisi penanda, lalu `vite.config.ts` menggantinya dengan alamat relatif tiap halaman.
 */
export const akar = import.meta.env.SSR
  ? '/__AKAR__/'
  : import.meta.env.PROD
    ? new URL(import.meta.url.replace(/assets\/[^/]*$/, '')).pathname
    : '/'
