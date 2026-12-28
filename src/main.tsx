import '@fontsource/atkinson-hyperlegible/latin-400.css'
import '@fontsource/atkinson-hyperlegible/latin-700.css'
import '@fontsource-variable/bricolage-grotesque'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { PenyediaBerangkat } from './komponen/Berangkat'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <PenyediaBerangkat>
        <App />
      </PenyediaBerangkat>
    </HashRouter>
  </StrictMode>,
)
