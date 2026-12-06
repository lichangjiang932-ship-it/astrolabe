import { defaultTheme, lightTheme, type AstrolabeTheme } from '@astrolabe/react';

export const OBSERVATORY_WHEEL: AstrolabeTheme = {
  ...defaultTheme,
  background: '#18152c',
  rim: '#2d2349',
  ring: '#695881',
  houseLine: '#58476f',
  tick: '#8c7ba4',
  text: '#fbf1e5',
  muted: '#d0c3df',
  transit: '#f7c994',
  natal: '#f8eefe',
  transitOpacity: 0.9,
  backdrop: '#e3aff320',
  aspectColors: {
    conjunction: '#f7bf93', sextile: '#86d9c9', square: '#f398ae', trine: '#8bbdfa', opposition: '#c3a7fe',
    semisextile: '#c8bfd9', semisquare: '#ebb877', quincunx: '#b5d78e',
  },
  elementColors: { fire: '#f19d95', earth: '#b7d897', air: '#ccb5fb', water: '#8ccfdc' },
};

export const DAYLIGHT_WHEEL: AstrolabeTheme = {
  ...lightTheme,
  background: '#fff9f0',
  rim: '#e4d8ed',
  ring: '#af98bd',
  houseLine: '#c1aeca',
  tick: '#816b99',
  text: '#302437',
  muted: '#695376',
  transit: '#995121',
  natal: '#32213b',
  transitOpacity: 0.9,
  backdrop: '#8e48851e',
  aspectColors: {
    conjunction: '#994b1e', sextile: '#277961', square: '#ac3d64', trine: '#266d9f', opposition: '#7454ac',
    semisextile: '#766589', semisquare: '#92632a', quincunx: '#516f32',
  },
  elementColors: { fire: '#ad4f57', earth: '#56743c', air: '#7653a5', water: '#34798c' },
};
