import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/v4/',
  plugins: [react()],
  build: {
    target: 'es2020',
    // three.js is ~600 kB minified on its own; it is lazy-loaded after first paint (see PERFORMANCE_AUDIT.md).
    chunkSizeWarningLimit: 1000,
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/tests/setup.ts'],
  },
} as never);
