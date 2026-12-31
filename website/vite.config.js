import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxies /musclehub requests to your local XAMPP PHP backend to avoid CORS issues.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Optional runtime packages for live in-browser TFLite Equipment AI
      external: ['@tensorflow/tfjs', '@tensorflow/tfjs-tflite'],
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/musclehub': {
        target: process.env.VITE_API_PROXY || 'http://localhost',
        changeOrigin: true,
      },
    },
  },
});
