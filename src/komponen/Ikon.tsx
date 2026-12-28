const bentuk = {
  pin: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  cari: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M16 16l4.5 4.5',
  kiri: 'M14.5 6l-6 6 6 6',
  kanan: 'M9.5 6l6 6-6 6',
  tutup: 'M6 6l12 12 M18 6L6 18',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  tambah: 'M12 5v14 M5 12h14',
  centang: 'M5 12.5l4.500 4.500L19 7.500',
  naik: 'M6 14.500l6-6 6 6',
  turun: 'M6 9.500l6 6 6-6',
  bagikan: 'M12 15V4 M8 7.500 12 3.500l4 4 M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7',
  rencana: 'M6 8.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z M18 20.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z M8.500 6H16a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h7.500',
  cerah: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M12 2.500v2 M12 19.500v2 M2.500 12h2 M19.500 12h2 M5.300 5.300l1.400 1.400 M17.300 17.300l1.400 1.400 M5.300 18.700l1.400-1.400 M17.300 6.700l1.400-1.400',
  berawan: 'M7 19h10a4 4 0 0 0 .600-7.950A6 6 0 0 0 6.100 11.100 4 4 0 0 0 7 19Z',
  kabut: 'M4 8h16 M6 12h12 M4 16h16 M8 20h8',
  hujan: 'M7 15h10a3.700 3.700 0 0 0 .500-7.370A5.500 5.500 0 0 0 7 7.700 3.700 3.700 0 0 0 7 15Z M8.500 18l-1 3 M12.500 18l-1 3 M16.500 18l-1 3',
  petir: 'M7 14h10a3.700 3.700 0 0 0 .500-7.370A5.500 5.500 0 0 0 7 6.700 3.700 3.700 0 0 0 7 14Z M12.500 11.500l-2.500 5h4l-2.500 5',
  awas: 'M12 4 2.8 20h18.4Z M12 10v4.5 M12 17.2v.1',
  mobil: 'M4 16v-3.5L6 7h12l2 5.5V16 M3.5 16h17v2.5h-17Z M4 12.5h16 M7 14.3v.1 M17 14.3v.1',
  motor: 'M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M9 16h4.500l2.500-5h-6l-2-2H5 M16 11l-1.500-4.500H12 M18 13l-2-2',
  bus: 'M5 17V6.5A2.500 2.500 0 0 1 7.500 4h9A2.500 2.500 0 0 1 19 6.500V17Z M5 11.500h14 M7 17v2.500 M17 17v2.500 M8.500 14.300v.1 M15.500 14.300v.1',
  kabar: 'M5 4h11v16H7a2 2 0 0 1-2-2Z M16 9h3v9a2 2 0 0 1-2 2 M8 8h5 M8 12h5 M8 16h3',
  semua: 'M4 4h6v6H4Z M14 4h6v6h-6Z M4 14h6v6H4Z M14 14h6v6h-6Z',
  pantai: 'M3 12c3-3 6-3 9 0s6 3 9 0 M3 18c3-3 6-3 9 0s6 3 9 0 M16 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  candi: 'M12 2.5V6 M9 10c0-2 1.5-4 3-4s3 2 3 4 M7 10h10v4H7Z M4.500 14h15v6.500h-15Z M10 20.500V17h4v3.500',
  alam: 'M2.500 19.500 9.500 7l4 7 2-3 6 8.500Z',
  museum: 'M3 9l9-5.500L21 9Z M5.500 9v8 M10 9v8 M14 9v8 M18.500 9v8 M3 20h18 M4 17h16',
  kota: 'M12 2.500v3 M10 11l2-5.500L14 11Z M10 11h4v5.500h-4Z M7.500 16.500h9v4h-9Z M4 20.500h16',
  kuliner: 'M7 3v7 M4 3v4.500a3 3 0 0 0 6 0V3 M7 10.500V21 M17 21v-7 M17 14c-2 0-3-2.200-3-5.500S15.300 3 17 3s3 2.200 3 5.500S19 14 17 14Z',
  'oleh-oleh': 'M5.500 8h13l1.200 12.500H4.300Z M8.500 11V7a3.500 3.500 0 0 1 7 0v4',
  rekreasi: 'M12 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M12 3v14 M5 10h14 M7.050 5.050l9.900 9.900 M16.950 5.050l-9.900 9.900 M12 10 8 21 M12 10l4 11 M6 21h12',
}

export type NamaIkon = keyof typeof bentuk

/** Ikon garis kecil. Selalu mendampingi teks atau aria-label. */
export default function Ikon({ nama, className = 'size-5' }: { nama: NamaIkon; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current stroke-[1.7] ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={bentuk[nama]} />
    </svg>
  )
}
