/** @type{import('jest').Config} */
module.exports = {
  preset: 'react-native',
  transformIgnorePatterns: [
    'node_modules/.pnpm/(?!(react-native|@react-native|@react-navigation|@gorhom\\+bottom-sheet|victory-|bitbucket|react-redux|zeego|react-use))',
  ],
  testPathIgnorePatterns: ['node_modules', 'e2e', '__e2e__', 'testData', '.pnpm-store', 'mockData.ts'],
  setupFilesAfterEnv: [
    './__mocks__/mock.ts',
    './node_modules/react-native-gesture-handler/jestSetup.js',
    './node_modules/@shopify/flash-list/jestSetup.js',
    './jest-setup.ts',
  ],
  modulePaths: ['node_modules'],
  moduleNameMapper: {
    '\\.svg': '<rootDir>/__mocks__/svgMock.ts',
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverageFrom: ['src/**/*.{js,ts,tsx}'],
  workerIdleMemoryLimit: '512MB',
};
