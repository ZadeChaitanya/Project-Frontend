// vite.config.js

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use the actual Ngrok URL here (without the /api part)
const NGROK_HOST = 'https://unquerulous-chae-uncharitably.ngrok-free.app';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: NGROK_HOST,
        changeOrigin: true,
        secure: false, // Ngrok usually handles HTTPS, but this prevents local certificate errors
        rewrite: (path) => path.replace(/^\/api/, '/api'), // Keep the /api prefix
      },
    },
  },
});