import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use './' for portable GitHub Pages builds under any repository name,
// or set base: '/germany-50-job-atlas-3d/' for an explicit project path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
          motion: ['gsap', 'lenis'],
        },
      },
    },
  },
});
