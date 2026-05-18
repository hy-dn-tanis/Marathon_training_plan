import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Marathon_training_plan/',
  plugins: [react()],
  server: {
    port: 5173,
  },
});