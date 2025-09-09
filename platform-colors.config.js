// TODO: Eventually we would want to import qknColors and bizColors like: const qknColors = require('app-components/utils/theme/qknColors')
// but it isn't working at the moment. It may be due to symlinks or module declaration

// const qknColors = require('app-components/utils/theme/qknColors')
// const bizColors = require('app-components/utils/theme/bizColors')
const colors = require('./src/colors/colorSemantics');

module.exports = {
  prefix: '',
  colors,
  javascript: {
    typescript: true,
    outputDirectory: 'src/colors/',
  },
  ios: {
    outputDirectory: 'ios/Simplifi/Images.xcassets/',
  },
  android: {
    outputDirectory: 'sharedKt/appResources/src/main/res/',
  },
};
