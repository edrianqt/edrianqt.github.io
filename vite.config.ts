import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/',
  // V6 ships only the allowlisted files in public-v6/. The previous public/ folder is not copied.
  publicDir: 'public-v6',
  plugins: [react()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'jsdom',
    include: ['src/v6/**/*.test.{ts,tsx}'],
    setupFiles: ['src/v6/tests/setup.ts'],
  },
} as never);
