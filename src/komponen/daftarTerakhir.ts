/** Halaman daftar yang terakhir dibuka beserta saringannya, supaya tombol di halaman detail bisa kembali ke sana. */
let terakhir: { pathname: string; search: string } | null = null

export const catatDaftar = (pathname: string, search: string) => {
  terakhir = { pathname, search }
}

export const daftarTerakhir = () => terakhir
