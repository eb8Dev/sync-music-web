import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { watchVisit } from './lib/events'
import App from './App'
import './style.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
if (window.location.pathname !== '/stats') watchVisit() // our own looks at the numbers don't count
