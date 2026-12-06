import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: 'es2022',
  platform: 'browser',
  external: ['react', 'react-dom', '@astrolabe/core'],
  loader: { '.css': 'css' },
  injectStyle: false,
});
