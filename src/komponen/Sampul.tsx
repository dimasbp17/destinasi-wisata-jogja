import type { ReactNode } from 'react'
import { urlFoto } from '../data'

type Props = { foto: string; posisi?: string; className?: string; kredit: ReactNode; tindih: string; children: ReactNode }

/**
 * Foto selebar layar dengan judul di kiri bawah. Menu atas berada di atas foto ini.
 * `tindih` adalah tinggi bagian bawah yang tertutup kartu pencarian, supaya kredit fotonya tetap terlihat.
 */
export default function Sampul({ foto, posisi = 'object-center', className = '', kredit, tindih, children }: Props) {
  return (
    <section className={`relative isolate flex flex-col justify-end overflow-hidden bg-tinta text-white ${className}`}>
      <img src={urlFoto(foto)} alt="" fetchPriority="high" className={`mengendap absolute inset-0 -z-10 size-full object-cover ${posisi}`} />
      <div className="tirai-atas" />
      <div className="tirai">
        <div className="wadah">{children}</div>
        <p className="wadah pt-6 pb-3 text-right text-sm">{kredit}</p>
        <div className={tindih} />
      </div>
    </section>
  )
}
