import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['parve-elissa-tectonically.ngrok-free.dev', '.ngrok-free.dev', '.ngrok.io'],
  },
})
