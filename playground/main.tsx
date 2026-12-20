import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import '@fontsource-variable/dm-sans'
import '@fontsource/magra/latin-400.css'
import './style.css'

createRoot(document.getElementById('root')!).render(<App />)
