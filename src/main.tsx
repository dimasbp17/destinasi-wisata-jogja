import '@fontsource-variable/red-hat-display'
import '@fontsource-variable/red-hat-text'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { akar } from './data/akar'
import { PenyediaBerangkat } from './komponen/Berangkat'
import { PenyediaRencana } from './komponen/Rencana'
import { daftarkanPekerja } from './pekerja/daftar'

// Tautan lama memakai `#`, misalnya `#/pantai/drini`.
const lama = () => location.hash.startsWith('#/') && akar + location.hash.slice(2)
const dariLama = lama()
if (dariLama) history.replaceState(null, '', dariLama)
window.addEventListener('hashchange', () => {
  const ke = lama()
  if (ke) location.replace(ke)
})
// Hosting menambahkan garis miring di akhir alamat, sedangkan di dalam web alamatnya ditulis tanpa itu.
if (location.pathname !== akar && location.pathname.endsWith('/'))
  history.replaceState(history.state, '', location.pathname.replace(/\/+$/, '') + location.search + location.hash)

daftarkanPekerja()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={akar}>
      <PenyediaBerangkat>
        <PenyediaRencana>
          <App />
        </PenyediaRencana>
      </PenyediaBerangkat>
    </BrowserRouter>
  </StrictMode>,
)
