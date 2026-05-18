import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Marathon_Training_Plan/',
  plugins: [react()],
  server: {
    port: 5173,
  },
});