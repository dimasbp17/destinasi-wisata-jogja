import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tautan, urlFoto, type Destinasi } from '../data'
import { levelAkses } from '../data/akses'
import { hitungBiaya, rentang, tiketSehari } from '../data/biaya'
import { artiKode, cuacaSinggah, hariPrakiraan, kategoriOmbak } from '../data/cuaca'
import { cekJam } from '../data/jam'
import { bacaKaki, hitungPerjalanan, kunci, simpanKaki, urutkanPerjalanan, type Perjalanan } from '../data/osrm'
import {
  dariTeksTautan,
  geser,
  keTautan,
  maksRencana,
  pisah,
  satukan,
  semuaIsi,
  sesuaikanIsi,
  singgahBawaan,
  susunJadwal,
  tautanMaps,
  urutkanTanggal,
  type Hari,
} from '../data/rencana'
import { bagikan } from '../komponen/bagikan'
import { useBerangkat } from '../komponen/Berangkat'
import Ikon from '../komponen/Ikon'
import { cukupLebar } from '../komponen/PembukaTempat'
import Sampul from '../komponen/Sampul'
import SorotanRencana from '../komponen/SorotanRencana'
import PerkiraanBiaya from '../komponen/PerkiraanBiaya'
import Pilihan from '../komponen/Pilihan'
import type Peta from '../komponen/PetaRencana'
import { meter, TautanSumber } from '../komponen/PrakiraanCuaca'
import { useRencana } from '../komponen/Rencana'
import StatusAkses from '../komponen/StatusAkses'
import TanpaFoto from '../komponen/TanpaFoto'
import { useCuaca } from '../komponen/useCuaca'
import { useOnline } from '../komponen/useOnline'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'

const PetaRencana = lazy<typeof Peta>(() => import('../komponen/PetaRencana').catch(() => ({ default: () => <></> })))

const durasi = (menit: number) => {
  const m = Math.round(menit / 5) * 5
  return [m >= 60 && `${Math.floor(m / 60)} jam`, (m % 60 > 0 || m < 60) && `${Math.max(5, m % 60)} menit`].filter(Boolean).join(' ')
}
/** Dibulatkan ke 5 menit, karena waktu tempuhnya perkiraan. */
const jam = (menit: number) => {
  const m = (Math.round(menit / 5) * 5) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`
}
const lamaSinggah = [15, 30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480]
const jarak = (km: number) => `± ${Math.max(1, Math.round(km))} km`

export default function Rencana() {
  const { titik, semua } = useBerangkat()
  const { isi, hari: tersimpan, singgah, biaya, kunjungan, atur, aturHari, aturSinggah, siapkanAkun } = useRencana()
  const [param, setParam] = useSearchParams()
  const [pesan, setPesan] = useState('')
  const [mengurutkan, setMengurutkan] = useState(false)

  useEffect(siapkanAkun, [])

  const peta = useMemo(() => new Map(semua.map((d) => [kunci(d), d])), [semua])
  // Hanya tempat yang masih ada di web.
  const hari = useMemo(() => tersimpan.map((h) => ({ ...h, isi: h.isi.filter((k) => peta.has(k)) })).filter((h) => h.isi.length), [tersimpan, peta])
  const tempat = useMemo(() => semuaIsi(hari).map((k) => peta.get(k)!), [hari, peta])
  const hilang = isi.length - tempat.length

  // Rencana dari tautan yang dibagikan. Tempat yang tidak dikenal dibuang.
  const dariTautan = param.get('isi')
  const hariKiriman = useMemo(
    () =>
      dariTeksTautan(dariTautan)
        .map((h) => ({ ...h, isi: h.isi.filter((k) => peta.has(k)) }))
        .filter((h) => h.isi.length),
    [dariTautan, peta],
  )
  const kiriman = semuaIsi(hariKiriman)
  const lupakanTautan = () => setParam({}, { replace: true })
  useEffect(() => {
    if (dariTautan === null) return
    if (!kiriman.length) setPesan('Tautan rencananya tidak berisi tempat yang dikenal.')
    else if (!isi.length) aturHari(hariKiriman)
    else if (keTautan(hariKiriman) !== keTautan(tersimpan)) return
    lupakanTautan()
  }, [dariTautan])

  const online = useOnline()
  const [hasil, setHasil] = useState<{ id: string; data: Perjalanan | null; galat?: string }>()
  const id = `${titik ? `${titik.lat},${titik.lon}` : ''}>${keTautan(hari)}`
  useEffect(() => {
    if (!tempat.length || (hasil?.id === id && hasil.data)) return
    let batal = false
    // Jeda singkat, supaya memindahkan urutan beberapa kali tidak meminta rute berkali-kali.
    const jeda = setTimeout(
      () =>
        hitungPerjalanan(
          titik,
          hari.map((h) => h.isi.map((k) => peta.get(k)!)),
        )
          .then((data) => {
            if (!batal) simpanKaki({ id, kaki: data.kaki })
            return { id, data }
          })
          .catch((e: Error) => ({ id, data: null, galat: e.message }))
          .then((h) => !batal && setHasil(h)),
      400,
    )
    return () => {
      batal = true
      clearTimeout(jeda)
    }
    // Dihitung lagi begitu tersambung, kalau tadi gagal.
  }, [id, online])
  const terakhir = useMemo(() => bacaKaki(id), [id])
  const terhitung = hasil?.id === id ? hasil : undefined
  const jalan = !terhitung?.data && terakhir ? { id, data: { kaki: terakhir, garis: tanpaGaris }, galat: undefined } : terhitung
  const kaki = jalan?.data?.kaki

  const urutkan = async () => {
    if (!titik) return
    setPesan('')
    setMengurutkan(true)
    try {
      const baru: Hari[] = []
      for (const h of hari) {
        const urut =
          h.isi.length > 2
            ? await urutkanPerjalanan(
                titik,
                h.isi.map((k) => peta.get(k)!),
              )
            : h.isi.map((_, i) => i)
        baru.push({ ...h, isi: urut.map((i) => h.isi[i]) })
      }
      setPesan(keTautan(baru) === keTautan(hari) ? 'Urutannya sudah yang tercepat.' : 'Urutannya sudah disusun ulang.')
      aturHari(baru)
    } catch (e) {
      setPesan((e as Error).message)
    }
    setMengurutkan(false)
  }

  const tambahKiriman = () => {
    const semuaTempat = [...new Set([...isi, ...kiriman])]
    if (semuaTempat.length > maksRencana) setPesan(`Rencana dibatasi ${maksRencana} tempat, jadi sebagian tidak ikut ditambahkan.`)
    aturHari(sesuaikanIsi(tersimpan, semuaTempat))
  }

  const bagikanRencana = async () => {
    if (await bagikan('Rencana jalan-jalan Jogja', `rencana/?isi=${keTautan(hari)}`)) setPesan('Tautannya sudah disalin.')
  }

  // Google Maps di browser HP hanya menerima 3 titik singgah, di desktop 9.
  const maps = hari.flatMap((h, n) =>
    tautanMaps(
      titik ? `${titik.lat},${titik.lon}` : null,
      h.isi.map((k) => new URL(peta.get(k)!.maps).searchParams.get('destination')!),
      matchMedia('(pointer: coarse)').matches ? 3 : 9,
      biaya.kendaraan,
    ).map((url, i, bagian) => ({
      url,
      label: [hari.length > 1 && `hari ${n + 1}`, bagian.length > 1 && `bagian ${i + 1} dari ${bagian.length}`].filter(Boolean).join(', '),
    })),
  )
  const lama = (k: string) => singgah[k] ?? singgahBawaan
  const hariIni = new Date().toLocaleDateString('sv-SE')
  const batasCuaca = new Date(Date.now() + (hariPrakiraan - 1) * 86400000).toLocaleDateString('sv-SE')
  const adaPrakiraan = (h: Hari) => h.tanggal >= hariIni && h.tanggal <= batasCuaca
  const { cari: cariCuaca, gagal: cuacaGagal } = useCuaca(hari.filter(adaPrakiraan).flatMap((h) => h.isi.map((k) => peta.get(k)!)))
  const km = kaki?.flat().reduce((a, [k]) => a + k, 0)
  const tiket = hari.flatMap((h) => tiketSehari(h.isi.map((k) => ({ kunci: k, retribusi: peta.get(k)!.retribusi }))))
  const jadwalHari = hari.map((h, n) => (kaki?.[n] ? susunJadwal(h.jam, kaki[n], h.isi.map(lama)) : undefined))
  const soalJam = new Map(
    hari.flatMap((h, n) =>
      h.isi.map((k, i) => {
        const waktu = jadwalHari[n]?.singgah[i]
        return [k, waktu && cekJam(peta.get(k)!, h.tanggal, waktu.tiba, waktu.pergi)] as const
      }),
    ),
  )
  // Foto pembukanya dari tempat pertama di rencana yang fotonya cukup lebar.
  const adaFoto = (d: Destinasi) => d.foto.find((f) => cukupLebar(f) && !f.contoh)
  const asalFoto = tempat.find(adaFoto) ?? peta.get('alam/paralayang-watugupit')!
  const fotoSampul = adaFoto(asalFoto)!
  const sulit = tempat.filter(
    (d) =>
      soalJam.get(kunci(d))?.tegas ||
      d.tutup ||
      d.peringatan ||
      levelAkses(d) === 'tidak' ||
      (biaya.kendaraan === 'mobil' && levelAkses(d) === 'motor'),
  )

  return (
    <>
      <title>Rencana perjalanan | Wisata Jogja</title>
      <Sampul
        key={asalFoto.slug}
        foto={fotoSampul.file}
        className={tempat.length ? 'min-h-104 lg:min-h-[min(64svh,34rem)]' : 'min-h-136 lg:min-h-[min(80svh,44rem)]'}
        tindih="h-3"
        kredit={
          <Link className="underline underline-offset-3" to={tautan(asalFoto)}>
            Foto: {asalFoto.nama}
          </Link>
        }
      >
        <h1 className="max-w-4xl text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] text-white sm:text-7xl lg:text-[5.5rem]">
          Rencana perjalanan
        </h1>
        {tempat.length > 0 ? (
          <p className="mt-4 max-w-2xl text-lg">
            {titik
              ? 'Berangkat dan pulang ke titik berangkatmu.'
              : 'Baru jarak antartempat yang dihitung. Isi titik berangkat supaya pergi dan pulangnya ikut dihitung.'}{' '}
            <button type="button" className="cursor-pointer font-semibold underline underline-offset-3" onClick={bukaTitikBerangkat}>
              {titik ? 'Ganti' : 'Isi'} titik berangkat
            </button>
          </p>
        ) : (
          <>
            <p className="mt-4 max-w-2xl text-lg">
              Belum ada tempat di rencanamu. Tekan tombol <Ikon nama="tambah" className="inline size-5 align-text-bottom" /> di kartu atau halaman
              tempat wisata, lalu urutan, jarak, dan waktu tempuhnya dihitung di sini.
            </p>
            <Link to="/jelajah" className="tombol mt-6">
              Cari tempat
            </Link>
          </>
        )}
      </Sampul>

      <div className="wadah">
        {dariTautan !== null && kiriman.length > 0 && isi.length > 0 && (
          <section aria-label="Rencana dari tautan" className="mt-6 rounded-3xl bg-awas-muda p-5 sm:p-6">
            <h2 className="text-xl">Kamu membuka rencana berisi {kiriman.length} tempat</h2>
            <p className="mt-2">
              {kiriman.map((k) => peta.get(k)!.nama).join(', ')}. Rencanamu sekarang berisi {isi.length} tempat.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="tombol-garis" onClick={() => (tambahKiriman(), lupakanTautan())}>
                Tambahkan ke rencanaku
              </button>
              <button type="button" className="tombol-garis" onClick={() => (aturHari(hariKiriman), lupakanTautan())}>
                Ganti rencanaku
              </button>
              <button type="button" className="tombol-garis" onClick={lupakanTautan}>
                Abaikan
              </button>
            </div>
          </section>
        )}

        <p aria-live="polite" className={pesan ? 'mt-4 font-semibold' : 'sr-only'}>
          {pesan}
        </p>
        {hilang > 0 && (
          <p className="mt-4 rounded-2xl bg-awas-muda px-5 py-3">
            {hilang} tempat di rencana ini sudah tidak ada di web.{' '}
            <button type="button" className="tautan cursor-pointer" onClick={() => atur(tempat.map(kunci))}>
              Hapus dari rencana
            </button>
          </p>
        )}
      </div>

      {tempat.length === 0 ? (
        <div className="mt-10 lg:mt-16">
          <SorotanRencana peta={peta} onPakai={() => window.scrollTo(0, 0)} />
        </div>
      ) : (
        <div className="wadah mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
          <section aria-label="Urutan tempat" className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
                {tempat.length} tempat{hari.length > 1 && `, ${hari.length} hari`}
              </h2>
              {titik && hari.some((h) => h.isi.length > 2) && (
                <button type="button" className="tombol-garis" onClick={urutkan} disabled={mengurutkan}>
                  <Ikon nama="rencana" />
                  {mengurutkan ? 'Menyusun…' : 'Susun urutan tercepat'}
                </button>
              )}
            </div>
            <p className="mt-2 text-base text-redup">
              Lama singgah awalnya 1 jam di tiap tempat, jadi sesuaikan sendiri. Jam tibanya perkiraan tanpa macet.
            </p>
            {hari.map((h, n) => {
              const kakiHari = kaki?.[n]
              const jadwal = jadwalHari[n]
              return (
                <div key={h.isi[0]} className={n ? 'mt-12 border-t border-garis pt-8' : 'mt-6'}>
                  {hari.length > 1 && <h3 className="mb-3 text-3xl font-extrabold tracking-[-0.03em]">Hari {n + 1}</h3>}
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="block w-48">
                      <span className="label">Tanggal</span>
                      <input
                        type="date"
                        className="isian"
                        value={h.tanggal}
                        onChange={(e) => aturHari(urutkanTanggal(hari.map((x, i) => (i === n ? { ...x, tanggal: e.target.value } : x))))}
                      />
                    </label>
                    <label className="block w-36">
                      <span className="label">{titik ? 'Jam berangkat' : 'Jam mulai'}</span>
                      <input
                        type="time"
                        className="isian"
                        value={h.jam}
                        onChange={(e) => e.target.value && aturHari(hari.map((x, i) => (i === n ? { ...x, jam: e.target.value } : x)))}
                      />
                    </label>
                    {n > 0 && (
                      <button type="button" className="tautan min-h-12 cursor-pointer" onClick={() => aturHari(satukan(hari, n))}>
                        Gabung dengan hari {n}
                      </button>
                    )}
                  </div>
                  {!adaPrakiraan(h) || cuacaGagal ? (
                    <p className="mt-2 text-base text-redup">
                      {!h.tanggal
                        ? 'Isi tanggalnya untuk mengecek jam buka dan melihat prakiraan cuaca.'
                        : h.tanggal < hariIni
                          ? 'Tanggal ini sudah lewat.'
                          : cuacaGagal
                            ? 'Prakiraan cuaca tidak bisa dimuat. Cek internet, lalu buka lagi halaman ini.'
                            : `Prakiraan cuaca baru ada untuk ${hariPrakiraan} hari ke depan.`}
                    </p>
                  ) : (
                    <p className="mt-2 text-base text-redup">
                      Cuaca saat kamu di sana, dari <TautanSumber />. Bisa berubah, jadi cek lagi menjelang berangkat.
                    </p>
                  )}
                  <ol className="mt-1">
                    {h.isi.map((k, i) => {
                      const d = peta.get(k)!
                      const nomor = tempat.indexOf(d) + 1
                      const waktu = jadwal?.singgah[i]
                      const cuaca = waktu && adaPrakiraan(h) ? cariCuaca(d) : undefined
                      const soal = soalJam.get(k)
                      const saatItu = cuaca && cuacaSinggah(cuaca, h.tanggal, waktu!.tiba, waktu!.pergi)
                      return (
                        <li key={k}>
                          <Kaki kaki={kakiHari?.[i]} kosong={!titik && i === 0}>
                            {i > 0 && (
                              <button type="button" className="tautan ml-auto min-h-11 cursor-pointer" onClick={() => aturHari(pisah(hari, n, i))}>
                                Mulai hari baru
                              </button>
                            )}
                          </Kaki>
                          <div className="relative flex items-start gap-4 py-2 sm:gap-6">
                            <span className="relative block h-36 w-28 shrink-0 overflow-hidden rounded-2xl bg-kabut sm:h-52 sm:w-64">
                              {d.foto[0] ? (
                                <img src={urlFoto(d.foto[0].file, true)} alt="" loading="lazy" className="size-full object-cover" />
                              ) : (
                                <TanpaFoto data={d} ringkas />
                              )}
                              <span className="absolute bottom-2 left-2 grid size-9 place-items-center rounded-full border-2 border-white bg-aksen font-bold text-white">
                                {nomor}
                              </span>
                            </span>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <p className="font-bold text-aksen tabular-nums">{waktu ? `${jam(waktu.tiba)}–${jam(waktu.pergi)}` : '…'}</p>
                              {saatItu && (
                                <p className="mt-0.5 mb-1.5 flex items-start gap-1.5 text-base leading-snug">
                                  <Ikon nama={artiKode(saatItu.kode).ikon} className="size-5" />
                                  <span>
                                    {artiKode(saatItu.kode).label}, {Math.round(saatItu.suhu)}°C, peluang hujan {saatItu.hujan}%
                                    {saatItu.ombak !== undefined && (
                                      <span className={saatItu.ombak >= 2.5 ? 'font-semibold text-awas' : ''}>
                                        , ombak {meter(saatItu.ombak)} ({kategoriOmbak(saatItu.ombak)})
                                      </span>
                                    )}
                                  </span>
                                </p>
                              )}
                              <Link
                                to={tautan(d)}
                                className="font-judul text-xl leading-tight font-bold underline-offset-4 hover:underline sm:text-2xl"
                              >
                                {d.nama}
                              </Link>
                              <p className="mt-0.5 text-base text-redup">{d.wilayah}</p>
                              <p className="text-base">
                                {d.retribusi} <span className="text-redup">·</span> <StatusAkses data={d} />
                              </p>
                              <p className="mt-1 line-clamp-2 text-base leading-snug text-redup">Jam buka: {d.jam ?? 'Belum pasti'}</p>
                              {soal && (
                                <p className={`mt-1 text-base leading-snug font-semibold ${soal.tegas ? 'text-awas' : 'text-hati'}`}>{soal.teks}</p>
                              )}
                              {(d.tutup || d.peringatan) && (
                                <p className="mt-1 text-base leading-snug font-semibold text-awas">{d.tutup ?? d.peringatan}</p>
                              )}
                              {kunjungan[k]?.sudah && <p className="mt-1 text-base font-semibold text-aman">Sudah pernah dikunjungi</p>}
                              {kunjungan[k]?.catatan && (
                                <p className="mt-1 text-base leading-snug wrap-anywhere whitespace-pre-line">Catatanmu: {kunjungan[k].catatan}</p>
                              )}
                              <div className="mt-2 w-40">
                                <Pilihan
                                  label="Lama singgah"
                                  opsi={[...new Set([...lamaSinggah, lama(k)])]
                                    .sort((a, b) => a - b)
                                    .map((m) => ({ nilai: String(m), label: durasi(m) }))}
                                  nilai={String(lama(k))}
                                  onGanti={(m) => aturSinggah(k, Number(m))}
                                />
                              </div>
                              <div className="mt-1 -mb-1 -ml-3 flex text-redup">
                                <Aksi ikon="naik" label={`Majukan ${d.nama}`} mati={nomor === 1} onKlik={() => aturHari(geser(hari, n, i, -1))} />
                                <Aksi
                                  ikon="turun"
                                  label={`Mundurkan ${d.nama}`}
                                  mati={nomor === tempat.length}
                                  onKlik={() => aturHari(geser(hari, n, i, 1))}
                                />
                                <Aksi ikon="tutup" label={`Hapus ${d.nama} dari rencana`} onKlik={() => atur(isi.filter((x) => x !== k))} />
                              </div>
                            </div>
                          </div>
                        </li>
                      )
                    })}
                  </ol>
                  {titik && <Kaki kaki={kakiHari?.[h.isi.length]} />}
                  {jadwal && (
                    <p className={titik ? 'ml-7 pl-5 font-semibold' : 'mt-4 font-semibold'}>
                      {titik ? 'Tiba kembali' : 'Selesai'} ± {jam(jadwal.pulang)}
                      {Math.round(jadwal.pulang / 5) * 5 >= 1440 && <span className="text-awas"> (lewat tengah malam)</span>}
                    </p>
                  )}
                </div>
              )
            })}
          </section>

          <aside aria-label="Ringkasan perjalanan" className="lengket">
            <div className="rounded-3xl bg-kabut p-5 sm:p-6">
              {jalan?.data && km !== undefined ? (
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-redup">Total jarak</dt>
                    <dd className="font-judul text-2xl font-bold">{jarak(km)}</dd>
                  </div>
                  <div>
                    <dt className="text-redup">Total di jalan</dt>
                    <dd className="font-judul text-2xl font-bold">± {durasi(jalan.data.kaki.flat().reduce((a, [, m]) => a + m, 0))}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-redup">
                      Perkiraan biaya {biaya.orang} orang,{' '}
                      <button type="button" className="tautan cursor-pointer" onClick={() => document.getElementById('biaya')?.scrollIntoView()}>
                        lihat rincian
                      </button>
                    </dt>
                    <dd className="font-judul text-2xl font-bold">± {rentang(hitungBiaya(tiket, km, biaya).total)}</dd>
                  </div>
                </dl>
              ) : (
                <p className={jalan?.galat ? 'font-semibold text-awas' : 'text-redup'}>{jalan?.galat ?? 'Menghitung jarak…'}</p>
              )}
              <p className="mt-3 text-base text-redup">
                {!titik
                  ? 'Baru jarak antartempat, belum termasuk pergi dan pulang.'
                  : hari.length > 1
                    ? 'Untuk semua hari, pulang ke titik berangkat tiap hari.'
                    : 'Sampai pulang lagi.'}{' '}
                Tanpa macet dan belum termasuk waktu di tiap tempat.
              </p>
              {sulit.length > 0 && (
                <p className="mt-3 flex gap-2 text-base font-semibold text-awas">
                  <Ikon nama="awas" className="mt-0.5 size-5" />
                  Cek dulu: {sulit.map((d) => d.pendek).join(', ')}.
                </p>
              )}
              <div className="mt-5 grid gap-2">
                {maps.map(({ url, label }) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="tombol">
                    {label ? `Google Maps, ${label}` : 'Buka rute di Google Maps'}
                  </a>
                ))}
                <button type="button" className="tombol-garis" onClick={bagikanRencana}>
                  <Ikon nama="bagikan" />
                  Bagikan tautan
                </button>
              </div>
              <p className="mt-4 text-base text-redup">Data dicek 27–28 Desember 2026. Pastikan jam buka dan kondisi jalannya sebelum berangkat.</p>
            </div>
            <div className="mt-4">
              <Suspense fallback={<div className="h-80 rounded-3xl bg-kabut lg:h-112" />}>
                <PetaRencana mulai={titik} tempat={tempat} garis={jalan?.data?.garis ?? tanpaGaris} />
              </Suspense>
            </div>
            <button
              type="button"
              className="tautan mt-4 min-h-11 cursor-pointer"
              onClick={() => window.confirm(`Kosongkan rencana berisi ${isi.length} tempat?`) && atur([])}
            >
              Kosongkan rencana
            </button>
          </aside>
        </div>
      )}

      <div className="wadah">
        {tempat.length > 0 && <PerkiraanBiaya tiket={tiket} tempat={(k) => peta.get(k)!} km={km} />}
        <Sinkron />
      </div>
    </>
  )
}

const tanpaGaris: Perjalanan['garis'] = []

/** Jarak di antara dua tempat. `kosong` untuk awal hari tanpa titik berangkat. */
function Kaki({ kaki, kosong, children }: { kaki?: [number, number]; kosong?: boolean; children?: ReactNode }) {
  if (kosong) return <div className="flex min-h-4 items-center text-base">{children}</div>
  return (
    <div className="ml-7 flex min-h-11 items-center gap-2 border-l-2 border-dashed border-langit pl-5 text-base text-redup tabular-nums">
      {kaki ? `${jarak(kaki[0])}, ${durasi(kaki[1])}` : '…'}
      {children}
    </div>
  )
}

function Aksi({ ikon, label, mati, onKlik }: { ikon: 'naik' | 'turun' | 'tutup'; label: string; mati?: boolean; onKlik: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={mati}
      onClick={onKlik}
      className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-kabut hover:text-tinta disabled:cursor-default disabled:opacity-30"
    >
      <Ikon nama={ikon} />
    </button>
  )
}

function Sinkron() {
  const { akun, galat, masuk, keluar } = useRencana()
  return (
    <section aria-label="Sinkronisasi" className="kotak mt-10 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div className="max-w-prose">
        <h2 className="text-xl">{akun ? 'Tersinkron dengan akunmu' : 'Pakai rencana ini di HP dan laptop'}</h2>
        <p className="mt-1 text-base text-redup">
          {akun
            ? `Masuk sebagai ${akun.nama}. Rencana dan catatanmu ikut muncul di perangkat lain yang memakai akun yang sama. Kalau keluar, semuanya dihapus dari browser ini, tapi tetap ada di akunmu.`
            : 'Tanpa masuk, rencana dan catatanmu hanya tersimpan di browser ini. Kalau masuk, yang disimpan di akunmu hanya rencana, tanda dikunjungi, dan catatan, bukan titik berangkatmu.'}{' '}
          <Link className="tautan" to="/privasi">
            {akun ? 'Privasi dan hapus akun' : 'Baca soal privasi'}
          </Link>
        </p>
        {galat && (
          <p role="alert" className="mt-2 text-base font-semibold text-awas">
            {galat}
          </p>
        )}
      </div>
      <button type="button" className="tombol-garis" onClick={akun ? keluar : masuk}>
        {akun ? 'Keluar' : 'Masuk dengan Google'}
      </button>
    </section>
  )
}
