module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/testing/setup.ts'],
  setupFilesAfterEnv: ['<rootDir>/testing/after-env.ts'],
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/testing/'],
  clearMocks: true,
};
