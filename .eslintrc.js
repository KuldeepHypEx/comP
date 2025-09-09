module.exports = {
  parser: '@typescript-eslint/parser',
  env: {
    browser: false,
    es2021: true,
    jest: true,
  },
  plugins: ['babel', 'react-hooks', 'react'],
  parserOptions: {
    ecmaVersion: 12,
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
    project: `${__dirname}/tsconfig.json`,
    babelOptions: {
      configFile: require.resolve('./babel.config.js'),
    },
  },
  rules: {
    'no-restricted-syntax': [
      'error',
      'LabeledStatement',
      'WithStatement',
      {
        selector: "LogicalExpression[operator='&&'] > JSXElement",
        message: 'Please use ternary operator instead',
      },
    ],
    'react-hooks/exhaustive-deps': 'error',
  },
  settings: {
    'import/resolver': {
      typescript: {
        project: `${__dirname}/tsconfig.json`,
      },
    },
    'import/parser': {
      '@typescript-eslint/parser': ['.ts', '.tsx'],
    },
    'import/ignore': ['react-native'],
    react: {
      version: 'detect',
    },
  },
};
