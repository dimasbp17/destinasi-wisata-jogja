import { useSyncExternalStore } from 'react'

const pantau = (ubah: () => void) => {
  window.addEventListener('online', ubah)
  window.addEventListener('offline', ubah)
  return () => {
    window.removeEventListener('online', ubah)
    window.removeEventListener('offline', ubah)
  }
}

export const useOnline = () => useSyncExternalStore(pantau, () => navigator.onLine, () => true)
