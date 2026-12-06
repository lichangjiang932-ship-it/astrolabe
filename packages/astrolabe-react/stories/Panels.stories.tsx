import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  AspectGrid,
  AspectsTable,
  BirthForm,
  Calendar,
  ChartSummary,
  CityPicker,
  ElementDistribution,
  InterpretationPanel,
  MoonPhase,
  PlanetsTable,
  ProfectionsTable,
} from '../src';
import { BEIJING, REPORT } from './samples';
import type { BirthInput } from '@astrolabe/core';
import { useState } from 'react';

const meta = {
  title: '星盘/面板',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const 星体落位表: Story = {
  render: () => (
    <div style={{ width: '46rem' }}>
      <PlanetsTable chart={BEIJING} showTransitColumn transitLongitudes={new Map()} />
    </div>
  ),
};

export const 相位表: Story = {
  render: () => (
    <div style={{ width: '40rem' }}>
      <AspectsTable aspects={BEIJING.aspects} />
    </div>
  ),
};

export const 解读面板: Story = {
  render: () => (
    <div style={{ width: '52rem' }}>
      <InterpretationPanel report={REPORT} />
    </div>
  ),
};

export const 元素分布: Story = {
  render: () => (
    <div style={{ width: '40rem' }}>
      <ElementDistribution chart={BEIJING} />
    </div>
  ),
};

export const 盘面摘要: Story = {
  render: () => (
    <div style={{ width: '40rem' }}>
      <ChartSummary chart={BEIJING} />
    </div>
  ),
};

export const 出生信息表单: Story = {
  render: () => {
    const [value, setValue] = useState<BirthInput>({
      date: '1990-05-15',
      time: '12:00',
      cityId: 'beijing',
      latitude: 39.9042,
      longitude: 116.4074,
      timezone: 'Asia/Shanghai',
    });
    return (
      <div style={{ width: '24rem' }}>
        <BirthForm value={value} onChange={setValue} />
      </div>
    );
  },
};

export const 日期选择器: Story = {
  render: () => {
    const [value, setValue] = useState('1990-05-15');
    return (
      <div style={{ width: '20rem' }}>
        <Calendar value={value} onChange={setValue} quickDates={[{ label: '今天', value: '2026-12-05' }]} />
      </div>
    );
  },
};

export const 相位格: Story = {
  render: () => (
    <div style={{ width: '40rem' }}>
      <AspectGrid chart={BEIJING} />
    </div>
  ),
};

export const 年度流年: Story = {
  render: () => (
    <div style={{ width: '42rem' }}>
      <ProfectionsTable chart={BEIJING} fromAge={1} toAge={30} />
    </div>
  ),
};

export const 月相: Story = {
  render: () => <MoonPhase chart={BEIJING} size={56} />,
};

export const 地点选择器: Story = {
  render: () => {
    const [value, setValue] = useState<BirthInput>({
      date: '1990-05-15',
      time: '12:00',
      cityId: 'beijing',
      latitude: 39.9042,
      longitude: 116.4074,
      timezone: 'Asia/Shanghai',
    });
    return (
      <div style={{ width: '22rem' }}>
        <CityPicker value={value} onChange={setValue} recents={[{ id: 'shanghai', name: '上海' }]} />
      </div>
    );
  },
};
