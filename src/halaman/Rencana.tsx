import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tautan, urlFoto, type Destinasi } from '../data'
import { dariSvg, hitungPerjalanan, kunci, urutkanPerjalanan, type Perjalanan } from '../data/osrm'
import { bersihkan, tautanMaps } from '../data/rencana'
import { useBerangkat } from '../komponen/Berangkat'
import Ikon from '../komponen/Ikon'
import type Peta from '../komponen/PetaRencana'
import { useRencana } from '../komponen/Rencana'
import StatusMobil from '../komponen/StatusMobil'
import TanpaFoto from '../komponen/TanpaFoto'
import { bukaTitikBerangkat } from '../komponen/TitikBerangkat'

const PetaRencana = lazy<typeof Peta>(() => import('../komponen/PetaRencana').catch(() => ({ default: () => <></> })))

const durasi = (menit: number) => {
  const m = Math.round(menit / 5) * 5
  return [m >= 60 && `${Math.floor(m / 60)} jam`, (m % 60 > 0 || m < 60) && `${Math.max(5, m % 60)} menit`].filter(Boolean).join(' ')
}
const jarak = (km: number) => `± ${Math.max(1, Math.round(km))} km`

export default function Rencana() {
  const { titik, asal, semua } = useBerangkat()
  const { isi, atur, siapkanAkun } = useRencana()
  const [param, setParam] = useSearchParams()
  const [pesan, setPesan] = useState('')
  const [mengurutkan, setMengurutkan] = useState(false)

  useEffect(siapkanAkun, [])

  const peta = useMemo(() => new Map(semua.map((d) => [kunci(d), d])), [semua])
  const tempat = useMemo(() => isi.map((k) => peta.get(k)).filter((d): d is Destinasi => !!d), [isi, peta])
  const hilang = isi.length - tempat.length
  const mulai = useMemo(() => titik ?? dariSvg({ x: 50, y: 30 }), [titik])

  // Rencana dari tautan yang dibagikan. Tempat yang tidak dikenal dibuang.
  const dariTautan = param.get('isi')
  const kiriman = useMemo(() => bersihkan(dariTautan?.split(',')).filter((k) => peta.has(k)), [dariTautan, peta])
  const lupakanTautan = () => setParam({}, { replace: true })
  useEffect(() => {
    if (dariTautan === null) return
    if (!kiriman.length) setPesan('Tautan rencananya tidak berisi tempat yang dikenal.')
    else if (!isi.length) atur(kiriman)
    else if (kiriman.join() !== isi.join()) return
    lupakanTautan()
  }, [dariTautan])

  const [hasil, setHasil] = useState<{ id: string; data: Perjalanan | null; galat?: string }>()
  const id = `${mulai.lat},${mulai.lon}>${tempat.map(kunci)}`
  useEffect(() => {
    if (!tempat.length) return
    let batal = false
    // Jeda singkat, supaya memindahkan urutan beberapa kali tidak meminta rute berkali-kali.
    const jeda = setTimeout(
      () =>
        hitungPerjalanan(mulai, tempat)
          .then((data) => ({ id, data }))
          .catch((e: Error) => ({ id, data: null, galat: e.message }))
          .then((h) => !batal && setHasil(h)),
      400,
    )
    return () => {
      batal = true
      clearTimeout(jeda)
    }
  }, [id])
  const jalan = hasil?.id === id ? hasil : undefined
  const kaki = jalan?.data?.kaki

  const pindah = (i: number, ke: number) => {
    const baru = tempat.map(kunci)
    ;[baru[i], baru[ke]] = [baru[ke], baru[i]]
    atur(baru)
  }

  const urutkan = async () => {
    setPesan('')
    setMengurutkan(true)
    try {
      const urut = await urutkanPerjalanan(mulai, tempat)
      const baru = urut.map((i) => kunci(tempat[i]))
      setPesan(baru.join() === isi.join() ? 'Urutannya sudah yang tercepat.' : 'Urutannya sudah disusun ulang.')
      atur(baru)
    } catch (e) {
      setPesan((e as Error).message)
    }
    setMengurutkan(false)
  }

  const bagikan = async () => {
    const url = `${location.href.split('#')[0]}#/rencana?isi=${tempat.map(kunci).join()}`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ title: 'Rencana jalan-jalan Jogja', url })
      await navigator.clipboard.writeText(url)
      setPesan('Tautannya sudah disalin.')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') window.prompt('Salin tautan ini:', url)
    }
  }

  // Google Maps di browser HP hanya menerima 3 titik singgah, di desktop 9.
  const maps = tautanMaps(
    titik ? `${titik.lat},${titik.lon}` : 'Rewulu Kulon, Godean, Sleman',
    tempat.map((d) => new URL(d.maps).searchParams.get('destination')!),
    matchMedia('(pointer: coarse)').matches ? 3 : 9,
  )
  const sulit = tempat.filter((d) => d.tutup || d.peringatan || d.mobil.level === 'tidak')

  return (
    <div className="wadah py-8 lg:py-10">
      <title>Rencana perjalanan | Wisata Jogja</title>
      <h1 className="text-4xl sm:text-5xl">Rencana perjalanan</h1>
      <p className="mt-3 text-redup">
        Berangkat dan pulang ke {asal}.{' '}
        <button type="button" className="tautan cursor-pointer" onClick={bukaTitikBerangkat}>
          Ganti titik berangkat
        </button>
      </p>

      {dariTautan !== null && kiriman.length > 0 && isi.length > 0 && (
        <section aria-label="Rencana dari tautan" className="mt-6 rounded-3xl bg-awas-muda p-5 sm:p-6">
          <h2 className="text-xl">Kamu membuka rencana berisi {kiriman.length} tempat</h2>
          <p className="mt-2">
            {kiriman.map((k) => peta.get(k)!.nama).join(', ')}. Rencanamu sekarang berisi {isi.length} tempat.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="tombol-garis" onClick={() => (atur([...isi, ...kiriman]), lupakanTautan())}>
              Tambahkan ke rencanaku
            </button>
            <button type="button" className="tombol-garis" onClick={() => (atur(kiriman), lupakanTautan())}>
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

      {tempat.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-kabut p-6 sm:p-10">
          <h2 className="text-2xl">Belum ada tempat di rencanamu</h2>
          <p className="mt-2 max-w-prose">
            Tekan tombol <Ikon nama="tambah" className="inline size-5 align-text-bottom" /> di kartu atau halaman tempat wisata. Urutan, jarak, dan waktu
            tempuhnya dihitung di sini.
          </p>
          <Link to="/jelajah" className="tombol mt-5">
            Cari tempat
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_26rem]">
          <section aria-label="Urutan tempat" className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">{tempat.length} tempat</h2>
              {tempat.length > 2 && (
                <button type="button" className="tombol-garis" onClick={urutkan} disabled={mengurutkan}>
                  <Ikon nama="rencana" />
                  {mengurutkan ? 'Menyusun…' : 'Susun urutan tercepat'}
                </button>
              )}
            </div>
            <ol className="mt-4">
              {tempat.map((d, i) => (
                <li key={kunci(d)}>
                  <Kaki kaki={kaki?.[i]} />
                  <div className="kotak relative flex gap-4 p-3">
                    <span className="relative block h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-kabut sm:w-36">
                      {d.foto[0] ? <img src={urlFoto(d.foto[0].file, true)} alt="" loading="lazy" className="size-full object-cover" /> : <TanpaFoto data={d} ringkas />}
                      <span className="absolute bottom-1.5 left-1.5 grid size-8 place-items-center rounded-full border-2 border-white bg-aksen font-bold text-white">
                        {i + 1}
                      </span>
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link to={tautan(d)} className="font-judul text-lg leading-tight font-bold underline-offset-4 hover:underline">
                        {d.nama}
                      </Link>
                      <p className="mt-0.5 text-base text-redup">{d.wilayah}</p>
                      <p className="text-base">
                        {d.retribusi} <span className="text-redup">·</span> <StatusMobil level={d.mobil.level} />
                      </p>
                      {(d.tutup || d.peringatan) && <p className="mt-1 text-base leading-snug font-semibold text-awas">{d.tutup ?? d.peringatan}</p>}
                      <div className="-mb-1 -ml-3 mt-auto flex text-redup">
                        <Aksi ikon="naik" label={`Majukan ${d.nama}`} mati={i === 0} onKlik={() => pindah(i, i - 1)} />
                        <Aksi ikon="turun" label={`Mundurkan ${d.nama}`} mati={i === tempat.length - 1} onKlik={() => pindah(i, i + 1)} />
                        <Aksi ikon="tutup" label={`Hapus ${d.nama} dari rencana`} onKlik={() => atur(isi.filter((k) => k !== kunci(d)))} />
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <Kaki kaki={kaki?.[tempat.length]} pulang />
          </section>

          <aside aria-label="Ringkasan perjalanan" className="lg:sticky lg:top-24">
            <div className="rounded-3xl bg-kabut p-5 sm:p-6">
              {jalan?.data ? (
                <dl className="grid grid-cols-2 gap-4">
                  <div>
                    <dt className="text-redup">Total jarak</dt>
                    <dd className="font-judul text-2xl font-bold">{jarak(jalan.data.kaki.reduce((a, [km]) => a + km, 0))}</dd>
                  </div>
                  <div>
                    <dt className="text-redup">Total di jalan</dt>
                    <dd className="font-judul text-2xl font-bold">± {durasi(jalan.data.kaki.reduce((a, [, m]) => a + m, 0))}</dd>
                  </div>
                </dl>
              ) : (
                <p className={jalan?.galat ? 'font-semibold text-awas' : 'text-redup'}>{jalan?.galat ?? 'Menghitung jarak…'}</p>
              )}
              <p className="mt-3 text-base text-redup">Sampai pulang lagi, tanpa macet dan belum termasuk waktu di tiap tempat.</p>
              {sulit.length > 0 && (
                <p className="mt-3 flex gap-2 text-base font-semibold text-awas">
                  <Ikon nama="awas" className="mt-0.5 size-5" />
                  Cek dulu: {sulit.map((d) => d.pendek).join(', ')}.
                </p>
              )}
              <div className="mt-5 grid gap-2">
                {maps.map((url, i) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="tombol">
                    {maps.length > 1 ? `Google Maps, bagian ${i + 1} dari ${maps.length}` : 'Buka rute di Google Maps'}
                  </a>
                ))}
                <button type="button" className="tombol-garis" onClick={bagikan}>
                  <Ikon nama="bagikan" />
                  Bagikan tautan
                </button>
              </div>
              <p className="mt-4 text-base text-redup">Data dicek 27–28 Desember 2026. Pastikan jam buka dan kondisi jalannya sebelum berangkat.</p>
            </div>
            <div className="mt-4">
              <Suspense fallback={<div className="h-80 rounded-3xl bg-kabut lg:h-112" />}>
                <PetaRencana mulai={mulai} bawaan={!titik} tempat={tempat} garis={jalan?.data?.garis ?? tanpaGaris} />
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

      <Sinkron />
    </div>
  )
}

const tanpaGaris: Perjalanan['garis'] = []

/** Jarak dari tempat sebelumnya. */
function Kaki({ kaki, pulang }: { kaki?: [number, number]; pulang?: boolean }) {
  return (
    <p className="ml-7 flex min-h-11 items-center gap-2 border-l-2 border-dashed border-langit pl-5 text-base text-redup tabular-nums">
      {pulang && <span className="font-semibold text-tinta">Pulang</span>}
      {kaki ? `${jarak(kaki[0])}, ${durasi(kaki[1])}` : '…'}
    </p>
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
            ? `Masuk sebagai ${akun.nama}. Rencana ini ikut muncul di perangkat lain yang memakai akun yang sama. Kalau keluar, rencananya dihapus dari browser ini, tapi tetap ada di akunmu.`
            : 'Tanpa masuk, rencana hanya tersimpan di browser ini. Kalau masuk, yang disimpan di akunmu hanya daftar tempatnya, bukan titik berangkatmu.'}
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
