import { defineConfig } from 'oxlint'
import { RECOMMENDED_RULES } from 'oxlint-plugin-react-doctor'

const limits = { skipComments: true, skipBlankLines: true }

export default defineConfig({
  plugins: ['typescript', 'import', 'unicorn', 'oxc', 'promise', 'react'],
  jsPlugins: [
    { name: 'react-doctor', specifier: 'oxlint-plugin-react-doctor' },
  ],
  env: { browser: true, builtin: true },
  ignorePatterns: ['dist/**'],
  options: { typeAware: true },
  categories: { correctness: 'error' },
  rules: {
    ...RECOMMENDED_RULES,
    // These controls are not memoized. Inline handlers and values don't defeat a cache.
    'react-doctor/jsx-no-new-function-as-prop': 'off',
    'react-doctor/jsx-no-new-object-as-prop': 'off',
    'react-doctor/jsx-no-new-array-as-prop': 'off',
    'max-lines': ['error', { max: 300, ...limits }],
    'max-lines-per-function': ['error', { max: 60, ...limits, IIFEs: true }],
    'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    'unicorn/prefer-node-protocol': 'error',
    'oxc/only-used-in-recursion': 'error',
    'oxc/no-accumulating-spread': 'error',
    'no-var': 'error',
    'prefer-const': 'error',
    'no-shadow': 'error',
    'promise/catch-or-return': 'error',
    'promise/always-return': ['error', { ignoreLastCallback: true }],
  },
})
