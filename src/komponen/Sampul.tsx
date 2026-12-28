import type { ReactNode } from 'react'
import { urlFoto } from '../data'

type Props = { foto: string; posisi?: string; className?: string; kredit: ReactNode; tindih: string; children: ReactNode }

/**
 * Foto selebar layar dengan judul di tengah. Menu atas berada di atas foto ini.
 * `tindih` adalah tinggi bagian bawah yang tertutup kartu pencarian, supaya kredit fotonya tetap terlihat.
 */
export default function Sampul({ foto, posisi = 'object-center', className = '', kredit, tindih, children }: Props) {
  return (
    <section className={`relative isolate flex flex-col overflow-hidden bg-tinta text-white ${className}`}>
      <img src={urlFoto(foto)} alt="" fetchPriority="high" className={`mengendap absolute inset-0 -z-10 size-full object-cover ${posisi}`} />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-tinta/65 via-tinta/40 to-tinta/35" />
      <div className="wadah flex flex-1 flex-col items-center text-center">{children}</div>
      <p className="wadah pt-10 pb-3 text-right text-sm">{kredit}</p>
      <div className={tindih} />
    </section>
  )
}
