/**
 * main.jsx
 * Entry point — mount React App vao #root trong index.html
 * Import index.css de load Tailwind CSS v4 + CSS variables
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
