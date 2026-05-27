import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Apply theme before first paint (prevents flash).
const storedTheme = localStorage.getItem('theme')
const prefersDark =
  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
const shouldUseDark = storedTheme ? storedTheme === 'dark' : prefersDark
document.documentElement.classList.toggle('dark', shouldUseDark)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
