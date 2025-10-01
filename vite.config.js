// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Força o Vite a nunca puxar uma segunda cópia de React via dependências
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom']
  },
  server: {
    port: 5173,
    open: false
  }
})