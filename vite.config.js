import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    // Allow the lazy-loaded 3D Map chunk to carry Three.js/R3F without warning,
    // while keeping the initial List view bundle completely free of 3D libraries.
    chunkSizeWarningLimit: 1200,
  },
});
