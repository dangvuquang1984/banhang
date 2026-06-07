import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
// Plugin: @tailwindcss/vite — dùng Tailwind v4 (không cần tailwind.config.js)
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
