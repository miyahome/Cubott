import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Local development configuration
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './client/src'),
      '@assets': path.resolve(__dirname, './attached_assets'),
      '@shared': path.resolve(__dirname, './shared'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false,
    hmr: {
      port: 3001,
    },
  },
  build: {
    outDir: 'dist/public',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
  optimizeDeps: {
    exclude: ['fsevents'],
  },
  // Fix CJS Node API deprecation warning
  esbuild: {
    target: 'node18',
  },
});