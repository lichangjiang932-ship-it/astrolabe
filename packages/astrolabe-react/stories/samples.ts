import {
  computeNatalChart,
  computeTransitChart,
  interpretChart,
} from '@astrolabe/core';

/** Storybook 示例数据（放在独立文件，避免被 Storybook 识别成 story）。 */
export const BEIJING = computeNatalChart({
  date: '1990-05-15',
  time: '12:00',
  cityId: 'beijing',
});

export const LONDON = computeNatalChart({
  date: '1975-03-03',
  time: '06:30',
  cityId: 'london',
});

export const NEW_YORK = computeNatalChart({
  date: '1969-07-20',
  time: '20:10',
  cityId: 'new-york',
});

export const TRANSIT = computeTransitChart(BEIJING, new Date('2026-06-15T12:00:00Z'));

export const REPORT = interpretChart(BEIJING);

export const sampleCharts = { BEIJING, LONDON, NEW_YORK, TRANSIT };
