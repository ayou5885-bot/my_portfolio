import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: { port: 5175, strictPort: false, host: true },
  preview: { port: 4175, strictPort: false, host: true },
})
