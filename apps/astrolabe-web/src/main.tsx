import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@astrolabe/design/styles.css';
import '@astrolabe/react/styles.css';
import './styles.css';
import './theme.css';
import { App } from './App';

const container = document.getElementById('root');
if (!container) throw new Error('找不到 #root 挂载点');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
