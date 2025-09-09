/** @type {import('@babel/core').TransformOptions} */
const config = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    [
      'module-resolver',
      {
        extensions: ['.js', '.ts', '.tsx', '.ios.js', '.android.js'],
        alias: {
          __mocks__: './__mocks__',
          src: './src',
          colors: './src/colors',
          data: './src/data',
          components: './src/components',
          containers: './src/containers',
          createReducers: './src/createReducers',
          assets: './src/assets',
          configs: './src/configs',
          hooks: './src/hooks',
          strings: './src/localized/strings',
          store: './src/store',
          persistor: './src/persistor',
          themes: './src/themes',
          utils: './src/utils',
          views: './src/views',
          forms: ['./src/forms'],
        },
      },
    ],
  ],
  env: {
    test: {
      plugins: ['dynamic-import-node'],
    },
  },
};

module.exports = config;
