import { akar } from '../data/akar'

/**
 * Membagikan halaman web ini lewat menu bagikan di HP, atau menyalin tautannya di desktop.
 * `jalur` ditulis tanpa garis miring di depan. Titik berangkat jangan pernah dimasukkan. Hasilnya `true` kalau tautannya disalin.
 */
export async function bagikan(judul: string, jalur: string): Promise<boolean> {
  const url = `${location.origin}${akar}${jalur}`
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: judul, url })
      return false
    }
    await navigator.clipboard.writeText(url)
    return true
  } catch (e) {
    if ((e as Error).name !== 'AbortError') window.prompt('Salin tautan ini:', url)
    return false
  }
}
