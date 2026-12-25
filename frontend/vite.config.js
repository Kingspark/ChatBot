import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths let one build run at a domain root or in a subfolder.
  base: './',
  plugins: [react()],
});
