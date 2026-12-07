import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5180,
    // Occupied → fail loudly instead of silently moving to 5181+
    // (opening http://127.0.0.1:5180 would then show ERR_CONNECTION_REFUSED / -102).
    strictPort: true,
  },
})
