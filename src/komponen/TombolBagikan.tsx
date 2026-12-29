import { useEffect, useState } from 'react'
import { tautan, type Destinasi } from '../data'
import { bagikan } from './bagikan'
import Ikon from './Ikon'

/** Tombol untuk membagikan satu tempat. */
export default function TombolBagikan({ data: d, className = '' }: { data: Destinasi; className?: string }) {
  const [disalin, setDisalin] = useState(false)
  useEffect(() => {
    if (!disalin) return
    const jeda = setTimeout(() => setDisalin(false), 3000)
    return () => clearTimeout(jeda)
  }, [disalin])
  return (
    <>
      <button type="button" className={`tombol-garis ${className}`} onClick={async () => setDisalin(await bagikan(d.nama, `${tautan(d).slice(1)}/`))}>
        <Ikon nama={disalin ? 'centang' : 'bagikan'} className={`size-5 ${disalin ? 'text-aman' : ''}`} />
        {disalin ? 'Tautan disalin' : 'Bagikan tempat ini'}
      </button>
      <span role="status" className="sr-only">
        {disalin && 'Tautan disalin'}
      </span>
    </>
  )
}
