export default {
  env: {
    browser: true,
    es6: true,
    node: true
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/eslint-recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'plugin:import/electron',
    'plugin:import/typescript'
  ],
  settings: {
    typescript: {
      project: './tsconfig.json'
    },
    'import/resolver': {
      alias: { map: [['~', './src']] }
    }
  },
  parser: '@typescript-eslint/parser'
};
