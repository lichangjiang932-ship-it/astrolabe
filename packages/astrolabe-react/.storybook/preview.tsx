import type { Preview } from '@storybook/react-vite';
import '../src/styles.css';

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'astrolabe',
      values: [
        { name: 'astrolabe', value: '#0d0e13' },
        { name: 'light', value: '#f7f5f0' },
      ],
    },
  },
  globalTypes: {
    theme: {
      description: '主题',
      defaultValue: 'dark',
      toolbar: {
        items: [
          { value: 'dark', title: '深色' },
          { value: 'light', title: '浅色' },
        ],
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: '1.5rem', background: '#0d0e13', minHeight: '100%' }}>
        <Story />
      </div>
    ),
  ],
};

export default preview;
