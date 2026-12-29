import { urlFoto, type Destinasi, type Foto } from '../data'
import { altFoto, KreditFoto } from './PembukaTempat'

/** Foto lain di sela tulisan, dengan bentuk aslinya. */
export default function FotoLain({ data: d, foto: f }: { data: Destinasi; foto: Foto }) {
  return (
    <figure className="mt-12">
      <img
        src={urlFoto(f.file)}
        alt={altFoto(d, f)}
        width={f.lebar}
        height={f.tinggi}
        loading="lazy"
        className="max-h-140 w-full rounded-2xl object-cover"
      />
      <figcaption className="mt-2 text-sm text-redup">
        <KreditFoto data={d} foto={f} />
      </figcaption>
    </figure>
  )
}
