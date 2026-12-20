import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import hooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['dist', 'dist-ssr', 'node_modules', 'test-results', 'playwright-report', 'design', 'media-src', 'src/app', 'src/components', 'src/experiments', 'src/lib', 'src/pages', 'src/sections', 'src/styles', 'src/tests', 'src/three', 'src/*.ts', 'src/*.tsx'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  { files: ['scripts/**/*.mjs', '*.config.*'], languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } } },
  // Playwright scripts pass callbacks that run in the page.
  { files: ['scripts/v6/*.mjs', 'e2e/**/*.ts'], languageOptions: { globals: { document: 'readonly', window: 'readonly', sessionStorage: 'readonly', localStorage: 'readonly', setTimeout: 'readonly' } } },
);
