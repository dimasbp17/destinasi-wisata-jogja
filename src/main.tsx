import '@fontsource-variable/red-hat-display'
import '@fontsource-variable/red-hat-text'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { PenyediaBerangkat } from './komponen/Berangkat'
import { PenyediaRencana } from './komponen/Rencana'
import { daftarkanPekerja } from './pekerja/daftar'

daftarkanPekerja()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <PenyediaBerangkat>
        <PenyediaRencana>
          <App />
        </PenyediaRencana>
      </PenyediaBerangkat>
    </HashRouter>
  </StrictMode>,
)
