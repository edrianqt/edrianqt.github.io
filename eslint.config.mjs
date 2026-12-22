import ts from 'typescript-eslint'
import js from '@eslint/js'
export default ts.config(
  {
    files: ['**/*.mjs'],
    rules: { 'no-unused-vars': 'error', 'no-unreachable': 'error', 'no-constant-condition': 'error' },
  },
  { files: ['**/*.{ts,tsx}'], extends: [js.configs.recommended, ...ts.configs.recommended] },
)
