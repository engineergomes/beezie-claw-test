import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
  {
    rules: {
      // Blank lines between logical blocks: after a group of declarations, around control flow, before return.
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: ['const', 'let'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
        { blankLine: 'always', prev: '*', next: ['if', 'try', 'for', 'while', 'switch'] },
        { blankLine: 'always', prev: ['if', 'try', 'for', 'while', 'switch'], next: '*' },
        { blankLine: 'any', prev: 'if', next: 'if' },
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
    },
  },
])

export default eslintConfig
