import type { Meta, StoryObj } from '@storybook/react-vite';
import { Astrolabe } from '../src/Astrolabe';
import { BEIJING, LONDON, NEW_YORK, TRANSIT } from './samples';

const meta = {
  title: '星盘/Astrolabe',
  component: Astrolabe,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: { control: { type: 'range', min: 320, max: 760, step: 20 } },
    showAspects: { control: 'boolean' },
    showTransit: { control: 'boolean' },
  },
} satisfies Meta<typeof Astrolabe>;

export default meta;
type Story = StoryObj<typeof meta>;

export const 本命盘: Story = {
  args: {
    chart: BEIJING,
    size: 560,
    showAspects: true,
    showTransit: false,
  },
};

export const 叠加行运: Story = {
  args: {
    chart: BEIJING,
    transit: TRANSIT,
    size: 560,
    showAspects: true,
    showTransit: true,
  },
};

export const 伦敦: Story = {
  args: {
    chart: LONDON,
    size: 560,
    showAspects: true,
    showTransit: false,
  },
};

export const 纽约: Story = {
  args: {
    chart: NEW_YORK,
    size: 560,
    showAspects: true,
    showTransit: false,
  },
};

export const 隐藏相位线: Story = {
  args: {
    chart: BEIJING,
    size: 560,
    showAspects: false,
    showTransit: false,
  },
};
