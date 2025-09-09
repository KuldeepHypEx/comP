const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

module.exports = (async () => {
  const defaults = await getDefaultConfig(__dirname);
  return mergeConfig(defaults, {
    resolver: {
      resolverMainFields: ['sbmodern', 'react-native', 'browser', 'main'],
      assetExts: defaults.resolver.assetExts.filter((ext) => ext !== 'svg'),
      sourceExts: [...defaults.resolver.sourceExts, 'svg'],
      unstable_enableSymlinks: true,
      unstable_enablePackageExports: false,
    },
    transformer: {
      getTransformOptions: async () => ({
        transform: {
          experimentalImportSupport: false,
          inlineRequires: true,
        },
      }),
      babelTransformerPath: require.resolve('react-native-svg-transformer'),
      // minifier config recommended for pendo sdk:
      // https://support.pendo.io/hc/en-us/articles/360046395912-Developer-s-Guide-to-Installing-React-Native-for-iOS#01EQTXBXKJJW3NMS6AFA76MJWK
      minifierConfig: {
        keep_classnames: true,
        keep_fnames: true,
        mangle: {
          keep_classnames: true,
          keep_fnames: true,
        },
      },
    },
  });
})();
