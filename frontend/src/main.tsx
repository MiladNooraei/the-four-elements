import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel/latin-600.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'
import { App } from './App'
import './landing/landing.css'

createRoot(document.getElementById('root')!).render(<App />)
