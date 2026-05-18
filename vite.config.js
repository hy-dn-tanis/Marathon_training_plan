import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/personal-training-assistant/',
  plugins: [react()],
  server: {
    port: 5173,
  },
});