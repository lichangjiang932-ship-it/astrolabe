import { defaultTheme, lightTheme, type AstrolabeTheme } from '@astrolabe/react';

export const OBSERVATORY_WHEEL: AstrolabeTheme = {
  ...defaultTheme,
  background: '#15120e',
  rim: '#1d1913',
  ring: '#5a5042',
  houseLine: '#3a3329',
  tick: '#756a59',
  text: '#ede5d6',
  muted: '#b8b0a1',
  transit: '#c9a66b',
  natal: '#e8dfcc',
  transitOpacity: 0.86,
  backdrop: 'rgba(201,166,107,0.05)',
  aspectColors: {
    conjunction: '#c9a66b', sextile: '#8ea5b4', square: '#b88272', trine: '#8ea5b4', opposition: '#b88272',
    semisextile: '#948a7c', semisquare: '#a28d6c', quincunx: '#948a7c',
  },
  elementColors: { fire: '#c18d79', earth: '#a6a081', air: '#aaa4b2', water: '#809ba8' },
};

export const DAYLIGHT_WHEEL: AstrolabeTheme = {
  ...lightTheme,
  background: '#faf6ed',
  rim: '#efe6d6',
  ring: '#b7aa93',
  houseLine: '#d8cdb9',
  tick: '#a89b85',
  text: '#2a2823',
  muted: '#716b5e',
  transit: '#8a6637',
  natal: '#2b2823',
  transitOpacity: 0.88,
  backdrop: 'rgba(138,102,55,0.06)',
  aspectColors: {
    conjunction: '#8a6637', sextile: '#4f7183', square: '#9c5143', trine: '#4f7466', opposition: '#8a5d58',
    semisextile: '#7e776a', semisquare: '#8f6f3f', quincunx: '#6f6a5e',
  },
  elementColors: { fire: '#9a5547', earth: '#65734a', air: '#5c687a', water: '#496b79' },
};
