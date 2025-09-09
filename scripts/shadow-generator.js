/**
 * This helper file generates all the elevation levels in iOS shadows to be used in src/theme/shadow.ts file.
 */

// @see https://github.com/material-components/material-components-web/blob/master/packages/mdc-elevation/_elevation-theme.scss
const elevations = [
  // y, blur
  [0, 0],
  [1, 1],
  [2, 2],
  [3, 4],
  [4, 5],
  [5, 8],
  [6, 10],
  [7, 10],
  [8, 10],
  [9, 12],
  [10, 14],
  [11, 15],
  [12, 17],
  [13, 19],
  [14, 21],
  [15, 22],
  [16, 24],
  [17, 26],
  [18, 28],
  [19, 29],
  [20, 31],
  [21, 33],
  [22, 35],
  [23, 36],
  [24, 38],
];

function interpolate(i, a, b, a2, b2) {
  return ((i - a) * (b2 - a2)) / (b - a) + a2;
}

// @see https://ethercreative.github.io/react-native-shadow-generator/
function calculateShadowStyle(elevation) {
  if (elevation === 0) {
    return {};
  }

  const [y, blur] = elevations[elevation];

  return {
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: y === 1 ? 1 : Math.floor(y * 0.5),
    },
    shadowOpacity: Math.round(interpolate(elevation, 1, 24, 0.2, 0.6) * 100) / 100,
    shadowRadius: Math.round(interpolate(blur, 1, 38, 1, 16) * 100) / 100,
    elevation,
  };
}

const styles = elevations.map((_, index) => calculateShadowStyle(index));

console.log(
  'export const shadow =',
  JSON.stringify(styles, null, 2)
    .replace(/"(\w+)":/g, '$1:')
    .replace(/"/g, "'"),
);
